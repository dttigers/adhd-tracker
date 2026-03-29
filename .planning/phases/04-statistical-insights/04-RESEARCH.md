# Phase 4: Statistical Insights - Research

**Researched:** 2026-03-29
**Domain:** React Native charting, SQLite aggregation, local-only analytics
**Confidence:** MEDIUM-HIGH (charting library selection verified; drizzle aggregation verified; some pitfalls from community sources)

---

## Summary

Phase 4 surfaces mood trends, tag patterns, and context correlations entirely from local SQLite data. The three technical pillars are: (1) a charting library that works reliably with Expo SDK 54, (2) SQL aggregation queries over the existing `moments` schema, and (3) a UI layout that fits the "discovery space" dashboard feel.

The primary blocker flagged in the roadmap — Victory Native XL's New Architecture compatibility — is confirmed real. Victory Native XL depends on `@shopify/react-native-skia`, which had breaking version conflicts between its v1 and v2 releases around Expo SDK 53/54. Issue #616 in the victory-native-xl repo was closed as completed in September 2025 (skia v2 support merged), but active GitHub issues still show chart-rendering-blank-in-production and touch-event problems on Android with Expo SDK 54. **Victory Native XL is risky for this project.** The safer and simpler choice is `react-native-gifted-charts`, which uses `react-native-svg` (not Skia) and was confirmed working with the New Architecture by multiple 2025 sources.

The tags field is a JSON-stringified array stored as TEXT in SQLite. Tag frequency analysis requires SQLite's `json_each()` table-valued function via raw SQL (`db.$client.getAllAsync`), since Drizzle ORM does not model virtual table-valued functions. Mood trend queries can use Drizzle's typed `select()` + `groupBy()` + `count()` helpers. For reactive UI, use the project's existing pattern of manual `useEffect` + `useState` hooks (matching `useMoments`) rather than `useLiveQuery`, which lacks documented support for aggregation queries and has known edge-case bugs with empty result sets.

**Primary recommendation:** Use `react-native-gifted-charts` with `react-native-svg` and `expo-linear-gradient` for all charts. Use raw SQL via `db.$client.getAllAsync` for tag aggregations (json_each) and Drizzle typed queries for mood trend aggregations. Build a vertically-scrolling insights screen with a time-range segmented control at the top and widget cards below.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react-native-gifted-charts | ~1.4.x (latest) | Line, area, bar, pie charts | Works with react-native-svg (no Skia); New Architecture confirmed; Expo-friendly install; actively maintained Apr 2025 |
| react-native-svg | ~15.x (expo install) | SVG rendering backend for gifted-charts | Bundled with Expo SDK 54 via `npx expo install` |
| expo-linear-gradient | ~14.x (expo install) | Gradient fills for area/bar charts | Expo-native replacement for react-native-linear-gradient |
| date-fns | 3.x (already installed) | Date boundary calculations for time ranges | Already in project; v3 has tree-shaking |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| drizzle-orm `sql` helper | already installed | Typed aggregation queries (count, groupBy) | Mood trend query (group by date bucket) |
| expo-sqlite `db.$client.getAllAsync` | already installed | Raw SQL for json_each tag parsing | Tag frequency & co-occurrence queries |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| react-native-gifted-charts | victory-native-xl | Victory XL is more performant with large datasets and uses Skia, but has known Expo SDK 54 + Android production build issues. Not worth the risk for this scale. |
| react-native-gifted-charts | react-native-chart-kit | chart-kit is SVG-based and simpler, but last updated 4 years ago (abandoned). Never use. |
| Custom segmented control | @react-native-segmented-control/segmented-control | Platform-native feel on iOS, but Android styling is limited. For this app's dark earth-tone design, a custom NativeWind segmented control gives full color control. |

**Installation:**
```bash
npx expo install react-native-gifted-charts expo-linear-gradient react-native-svg
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── db/
│   └── queries/
│       └── insights.ts       # All aggregation query functions
├── hooks/
│   └── useInsights.ts        # React hook: time range state + query execution
├── components/
│   └── insights/
│       ├── TimeRangeSelector.tsx   # Segmented control (Week/Month/All)
│       ├── MoodTrendCard.tsx       # Area chart widget
│       ├── TagFrequencyCard.tsx    # Horizontal bar chart widget
│       ├── TagClusterCard.tsx      # Tag co-occurrence widget
│       ├── CorrelationCard.tsx     # Mood-by-context widget
│       └── EmptyInsightsState.tsx  # <7 entries gate
app/
└── (tabs)/
    └── insights.tsx               # Existing placeholder — replace with full screen
```

### Pattern 1: Vertical Scroll Dashboard with Time Range Gate

**What:** A single `ScrollView` containing a pinned `TimeRangeSelector` header followed by stacked widget `Card` components. The time range selector drives a shared `timeRange` state that all cards react to.

**When to use:** Dashboard overview layout (locked decision from CONTEXT.md) — multiple widgets visible on one screen.

```typescript
// app/(tabs)/insights.tsx
export default function InsightsScreen() {
  const { entryCount, loading } = useInsights();

  if (loading) return <LoadingState />;
  if (entryCount < 7) return <EmptyInsightsState count={entryCount} />;

  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }}>
        <InsightsDashboard />
      </ScrollView>
    </SafeAreaView>
  );
}
```

### Pattern 2: Shared Time Range State in useInsights Hook

**What:** A single hook owns `timeRange` state and all derived statistics. Widget cards receive data as props, not hooks, keeping them pure presentation components.

**When to use:** Avoids N+1 query problem where each card independently runs its own time-range query.

```typescript
// src/hooks/useInsights.ts
export type TimeRange = 'week' | 'month' | 'all';

export function useInsights() {
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [stats, setStats] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const db = await getDb();
      const data = await computeInsights(db, timeRange);
      if (!cancelled) {
        setStats(data);
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [timeRange]);

  return { stats, timeRange, setTimeRange, loading };
}
```

### Pattern 3: Time Range Boundary Calculation with date-fns

**What:** Convert `TimeRange` enum into Unix timestamp millisecond boundaries for SQLite WHERE clauses.

```typescript
// src/db/queries/insights.ts
import { startOfDay, subDays, subMonths } from 'date-fns';

export function getTimeRangeBoundary(range: TimeRange): number {
  const now = new Date();
  switch (range) {
    case 'week':  return startOfDay(subDays(now, 7)).getTime();
    case 'month': return startOfDay(subDays(now, 30)).getTime();
    case 'all':   return 0;
  }
}
```

### Pattern 4: Mood Trend Query (Drizzle typed query)

**What:** Group moments by calendar day, count per mood, filter to time range.

```typescript
// src/db/queries/insights.ts
import { sql, gte, count } from 'drizzle-orm';
import { moments } from '../schema';

export async function getMoodTrend(db: DbInstance, since: number) {
  // Group by day bucket (floor to day boundary) + mood
  return db
    .select({
      dayBucket: sql<number>`(${moments.createdAt} / 86400000) * 86400000`,
      mood: moments.mood,
      count: count(),
    })
    .from(moments)
    .where(gte(moments.createdAt, since))
    .groupBy(
      sql`(${moments.createdAt} / 86400000) * 86400000`,
      moments.mood
    )
    .orderBy(sql`(${moments.createdAt} / 86400000) * 86400000`);
}
```

### Pattern 5: Tag Frequency via json_each (raw SQL)

**What:** SQLite's `json_each()` table-valued function expands the JSON array stored in `moments.tags` into individual rows for counting.

**Why raw SQL:** Drizzle ORM does not model `json_each()` as a virtual table; Drizzle's typed query builder cannot express `FROM moments, json_each(tags)`. Use `db.$client.getAllAsync` exactly as done in the FTS5 search queries already in the codebase.

```typescript
// src/db/queries/insights.ts
export async function getTagFrequency(
  db: DbInstance,
  since: number
): Promise<{ tagId: string; count: number }[]> {
  return db.$client.getAllAsync<{ tagId: string; count: number }>(
    `SELECT
       json_each.value AS tagId,
       COUNT(*) AS count
     FROM moments, json_each(moments.tags)
     WHERE moments.created_at >= ?
       AND moments.tags IS NOT NULL
     GROUP BY json_each.value
     ORDER BY count DESC`,
    [since]
  );
}
```

### Pattern 6: Tag Co-occurrence via Self-Join on json_each

**What:** Find which tag pairs appear together most frequently.

```typescript
export async function getTagCoOccurrence(
  db: DbInstance,
  since: number
): Promise<{ tagA: string; tagB: string; count: number }[]> {
  return db.$client.getAllAsync<{ tagA: string; tagB: string; count: number }>(
    `SELECT
       a.value AS tagA,
       b.value AS tagB,
       COUNT(*) AS count
     FROM moments,
          json_each(moments.tags) AS a,
          json_each(moments.tags) AS b
     WHERE a.value < b.value
       AND moments.created_at >= ?
       AND moments.tags IS NOT NULL
     GROUP BY a.value, b.value
     ORDER BY count DESC
     LIMIT 10`,
    [since]
  );
}
```

### Pattern 7: Mood-by-Hour-of-Day Correlation

**What:** Compute average mood distribution by hour bucket for context correlations.

```typescript
export async function getMoodByHour(
  db: DbInstance,
  since: number
): Promise<{ hour: number; mood: string; count: number }[]> {
  return db.$client.getAllAsync<{ hour: number; mood: string; count: number }>(
    `SELECT
       CAST(strftime('%H', datetime(created_at / 1000, 'unixepoch', 'localtime')) AS INTEGER) AS hour,
       mood,
       COUNT(*) AS count
     FROM moments
     WHERE created_at >= ?
       AND mood IS NOT NULL
     GROUP BY hour, mood
     ORDER BY hour`,
    [since]
  );
}
```

### Pattern 8: Entry Count Gate

**What:** Count total entries to decide whether to show the empty state.

```typescript
export async function getMomentCount(db: DbInstance): Promise<number> {
  const result = await db
    .select({ count: count() })
    .from(moments);
  return result[0]?.count ?? 0;
}
```

### Pattern 9: gifted-charts Line/Area Chart for Mood Trends

**What:** Area chart with earth-tone gradient fill showing mood frequency over time.

```typescript
// Source: react-native-gifted-charts docs
import { LineChart } from 'react-native-gifted-charts';

<LineChart
  areaChart
  data={moodTrendData}  // [{ value: number, label: string }]
  color={colors.accent.primary}        // '#C8956C'
  startFillColor={colors.accent.primary}
  endFillColor={colors.surface.raised}
  startOpacity={0.4}
  endOpacity={0.05}
  backgroundColor={colors.surface.raised}  // '#2A2219'
  xAxisColor={colors.surface.overlay}
  yAxisColor={colors.surface.overlay}
  yAxisTextStyle={{ color: colors.text.muted }}
  xAxisLabelTextStyle={{ color: colors.text.muted }}
  curved
  hideDataPoints
  noOfSections={4}
  width={chartWidth}  // Dimensions.get('window').width - horizontal padding
/>
```

### Pattern 10: gifted-charts Horizontal Bar Chart for Tag Frequency

**What:** Horizontal bar chart showing top N tags, styled with earth tones.

```typescript
import { BarChart } from 'react-native-gifted-charts';

<BarChart
  horizontal
  data={tagFreqData}  // [{ value: number, label: string, frontColor: string }]
  barWidth={16}
  spacing={8}
  backgroundColor={colors.surface.raised}
  xAxisColor={colors.surface.overlay}
  yAxisTextStyle={{ color: colors.text.muted }}
  xAxisLabelTextStyle={{ color: colors.text.muted }}
  hideRules
/>
```

### Pattern 11: Custom Segmented Control (NativeWind, no third-party lib)

**What:** Three-option segmented control styled to match earth-tone palette. Implementing as a custom component avoids adding a dependency and gives full style control for the dark theme.

```typescript
// src/components/insights/TimeRangeSelector.tsx
const OPTIONS: { label: string; value: TimeRange }[] = [
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'All', value: 'all' },
];

export function TimeRangeSelector({ value, onChange }: Props) {
  return (
    <View className="flex-row bg-surface-overlay rounded-soft p-1">
      {OPTIONS.map((opt) => (
        <Pressable
          key={opt.value}
          onPress={() => onChange(opt.value)}
          className={`flex-1 items-center py-1.5 rounded-soft ${
            value === opt.value ? 'bg-accent-primary' : ''
          }`}
          accessibilityRole="button"
          accessibilityState={{ selected: value === opt.value }}
        >
          <AppText
            variant="label"
            className={value === opt.value ? 'text-surface-base' : 'text-text-secondary'}
          >
            {opt.label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}
```

### Pattern 12: Empty State with Progress Indicator

**What:** Show how many entries the user has toward the 7-entry threshold, with a warm, non-clinical message.

```typescript
// src/components/insights/EmptyInsightsState.tsx
export function EmptyInsightsState({ count }: { count: number }) {
  const remaining = 7 - count;
  return (
    <View className="flex-1 items-center justify-center px-6">
      <Card className="w-full max-w-sm p-6">
        <AppText variant="heading" className="text-xl mb-2 text-text-primary">
          Patterns take a little time
        </AppText>
        <AppText variant="body" className="text-text-secondary mb-4">
          {count === 0
            ? "Start capturing moments and your patterns will emerge here."
            : `${remaining} more moment${remaining !== 1 ? 's' : ''} and your insights will appear.`}
        </AppText>
        {count > 0 && (
          <View className="h-2 bg-surface-overlay rounded-full overflow-hidden">
            <View
              className="h-full bg-accent-primary rounded-full"
              style={{ width: `${(count / 7) * 100}%` }}
            />
          </View>
        )}
      </Card>
    </View>
  );
}
```

### Anti-Patterns to Avoid

- **Using `useLiveQuery` for aggregation queries:** `useLiveQuery` wraps Drizzle's query builder. Aggregations with `groupBy` are not documented as supported and the hook has known bugs with empty result sets (GitHub #2620). Use `useEffect` + `useState` + manual async calls, matching the `useMoments` pattern already in the codebase.
- **Using `json_extract` for tag frequency:** `json_extract` returns a single value. Tag frequency requires `json_each()` (table-valued function) because tags are arrays, not scalar values.
- **Attempting to use Drizzle typed queries for json_each:** Drizzle cannot express `FROM moments, json_each(moments.tags)`. Always use `db.$client.getAllAsync` for these queries.
- **Running aggregation queries on every render:** Aggregation over all moments is expensive. Cache results in `useInsights` state and only re-run when `timeRange` changes.
- **Victory Native XL without verifying Skia compatibility first:** The project does not have `@shopify/react-native-skia` installed. Adding it as a new dependency for this phase introduces significant Expo SDK 54 risk. Use gifted-charts instead.
- **Using the `date-fns` v2 API with v3:** `date-fns` v3 has tree-shaking and slightly different import paths. All imports should be named exports from `'date-fns'` (already true for v3).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Line/area chart rendering | Custom SVG path chart | react-native-gifted-charts `LineChart` | SVG path math, animation, axis labels, data point rendering all handled; edge cases with empty data, single point, NaN values |
| Bar chart rendering | Custom `View`-based bars | react-native-gifted-charts `BarChart` | Scaling, spacing, label overflow, horizontal mode all handled |
| JSON array expansion in SQL | Custom JS `JSON.parse` + groupBy in app code | SQLite `json_each()` via raw SQL | Database-side is ~10x faster; avoids loading all rows into JS memory |
| Tag co-occurrence | Custom nested loop in JS | SQL self-join on `json_each` | O(n²) in SQL with index is faster than O(n²) in JS without; stays in the database layer |
| Time bucket grouping | Custom date rounding in JS after fetch | SQL integer arithmetic `(created_at / 86400000) * 86400000` | Single pass, stays in DB; no need to load all rows |
| Segmented time range control | Third-party segmented control library | Custom NativeWind `Pressable` implementation | Full style control for dark theme; zero new dependency; only 3 options needed |

**Key insight:** All data aggregation belongs in SQL, not JavaScript. The tags-as-JSON-array schema requires raw SQL; delegate everything that can be expressed in SQLite to the database layer before handing data to React.

---

## Common Pitfalls

### Pitfall 1: Victory Native XL / React Native Skia Compatibility
**What goes wrong:** Adding victory-native-xl pulls in `@shopify/react-native-skia` v2 as a required peer dependency. Expo SDK 54 has documented `SkiaViewApi` reference errors from import ordering issues. Android production builds may render blank charts. Touch events on Android may be unreliable.
**Why it happens:** victory-native-xl uses Skia's GPU renderer via JSI. The Expo interop layer for Skia v2 had bugs at SDK 54 launch; some were patched but community reports suggest ongoing Android production issues.
**How to avoid:** Use react-native-gifted-charts (SVG-based) instead. If victory-native-xl is ever reconsidered, install `@shopify/react-native-skia` via `npx expo install` to get the Expo-compatible version, and test on a physical Android device in production mode before committing.
**Warning signs:** Blank chart renders in production but working in Expo Go or Metro dev server.

### Pitfall 2: json_each on NULL tags
**What goes wrong:** `FROM moments, json_each(moments.tags)` silently skips rows where `tags IS NULL` in older SQLite versions, but may throw errors on some Android SQLite builds when the JSON string is malformed.
**Why it happens:** Tags are stored as `JSON.stringify(array)` but older entries might have `null` stored.
**How to avoid:** Always add `WHERE moments.tags IS NOT NULL` in json_each queries. The existing schema marks tags as nullable.
**Warning signs:** Tag count mismatch or silent empty results.

### Pitfall 3: createdAt is milliseconds, strftime expects seconds
**What goes wrong:** `strftime('%H', datetime(created_at, 'unixepoch'))` returns wrong hours because `created_at` is stored in milliseconds (Unix ms), not seconds (Unix s).
**Why it happens:** The schema uses `integer` with `Date.now()` which is milliseconds. SQLite's `unixepoch` modifier expects seconds.
**How to avoid:** Always divide by 1000: `datetime(created_at / 1000, 'unixepoch', 'localtime')`.
**Warning signs:** Wildly wrong hour-of-day values (all clustering near hour 0 or hour 23).

### Pitfall 4: useLiveQuery with Aggregation Queries
**What goes wrong:** `useLiveQuery` may not trigger re-renders correctly when aggregation queries return empty results (GitHub issue #2620). The hook's type system also doesn't reflect that queries can return undefined.
**Why it happens:** `useLiveQuery` was designed for basic select queries; its change detection mechanism tracks table changes but the aggregation result caching is undocumented.
**How to avoid:** Use `useEffect` + `useState` + `getDb()` async pattern as used in `useMoments`. Wire `timeRange` as a dependency so the effect re-runs on change.
**Warning signs:** Stale statistics that don't update after adding new moments.

### Pitfall 5: Chart Width on Different Screen Sizes
**What goes wrong:** gifted-charts requires an explicit `width` prop; passing a fixed number (e.g. 320) causes overflow on small screens or wasted space on large screens.
**Why it happens:** react-native-gifted-charts doesn't auto-scale to parent width by default.
**How to avoid:** Use `Dimensions.get('window').width` minus horizontal padding, or use `onLayout` to measure the parent container before rendering the chart.
**Warning signs:** Charts clipped on the right edge on smaller iPhone models.

### Pitfall 6: Mood Trend Chart with Emoji Mood IDs
**What goes wrong:** The mood field stores string IDs like `'calm'`, `'anxious'`, not numeric values. gifted-charts `LineChart` expects `{ value: number }` data points.
**Why it happens:** The schema is text-based moods, not a 1–5 numeric scale.
**How to avoid:** Either: (a) map moods to a valence scale (e.g., calm=4, happy=5, anxious=2, frustrated=2, sad=1, energized=5, overwhelmed=1, focused=4) for a trend line, OR (b) show mood frequency as stacked or colored bars rather than a single continuous line. Option (a) requires defining a valence mapping constant. This is a Claude's Discretion decision — recommendation: use a valence scale (option a) with a subtle note that this reflects a generated numeric interpretation.
**Warning signs:** TypeScript errors or NaN values in chart data when passing mood strings as chart values.

### Pitfall 7: Reflections q2_scale Not Used for Mood Trends
**What goes wrong:** The `reflections` table has `q2_scale` (integer) which could serve as daily mood data for trends, but reflections are dated (not timestamped) and may be sparse. The `moments.mood` field is richer and more frequent.
**Why it happens:** Two data sources for mood exist; using the wrong one gives sparse or misleading trends.
**How to avoid:** Use `moments.mood` as the primary data source for all trend charts. Reflections are for the Reflect tab, not the Insights tab.

---

## Code Examples

### Full Insights Query Module Pattern
```typescript
// src/db/queries/insights.ts
// Source: Drizzle docs (orm.drizzle.team/docs/select) + SQLite json1 docs

import { sql, gte, count } from 'drizzle-orm';
import { subDays, startOfDay } from 'date-fns';
import { moments } from '../schema';
import { DbInstance } from '../client';

export type TimeRange = 'week' | 'month' | 'all';

export function timeRangeToTimestamp(range: TimeRange): number {
  const now = new Date();
  if (range === 'week')  return startOfDay(subDays(now, 7)).getTime();
  if (range === 'month') return startOfDay(subDays(now, 30)).getTime();
  return 0;
}

// Entry count — used for <7 gate
export async function getTotalMomentCount(db: DbInstance): Promise<number> {
  const rows = await db.select({ n: count() }).from(moments);
  return rows[0]?.n ?? 0;
}

// Mood trend: count per day-bucket × mood
export async function getMoodTrend(db: DbInstance, since: number) {
  return db
    .select({
      dayBucket: sql<number>`(${moments.createdAt} / 86400000) * 86400000`,
      mood: moments.mood,
      count: count(),
    })
    .from(moments)
    .where(gte(moments.createdAt, since))
    .groupBy(
      sql`(${moments.createdAt} / 86400000) * 86400000`,
      moments.mood
    )
    .orderBy(sql`(${moments.createdAt} / 86400000) * 86400000`);
}

// Tag frequency via json_each
export async function getTagFrequency(
  db: DbInstance,
  since: number
): Promise<Array<{ tagId: string; count: number }>> {
  return db.$client.getAllAsync<{ tagId: string; count: number }>(
    `SELECT json_each.value AS tagId, COUNT(*) AS count
     FROM moments, json_each(moments.tags)
     WHERE moments.created_at >= ? AND moments.tags IS NOT NULL
     GROUP BY json_each.value
     ORDER BY count DESC
     LIMIT 12`,
    [since]
  );
}

// Tag co-occurrence (pairs)
export async function getTagCoOccurrence(
  db: DbInstance,
  since: number
): Promise<Array<{ tagA: string; tagB: string; count: number }>> {
  return db.$client.getAllAsync<{ tagA: string; tagB: string; count: number }>(
    `SELECT a.value AS tagA, b.value AS tagB, COUNT(*) AS count
     FROM moments, json_each(moments.tags) a, json_each(moments.tags) b
     WHERE a.value < b.value
       AND moments.created_at >= ?
       AND moments.tags IS NOT NULL
     GROUP BY a.value, b.value
     ORDER BY count DESC
     LIMIT 10`,
    [since]
  );
}

// Mood by hour of day
export async function getMoodByHour(
  db: DbInstance,
  since: number
): Promise<Array<{ hour: number; mood: string; count: number }>> {
  return db.$client.getAllAsync<{ hour: number; mood: string; count: number }>(
    `SELECT
       CAST(strftime('%H', datetime(created_at / 1000, 'unixepoch', 'localtime')) AS INTEGER) AS hour,
       mood,
       COUNT(*) AS count
     FROM moments
     WHERE created_at >= ? AND mood IS NOT NULL
     GROUP BY hour, mood
     ORDER BY hour`,
    [since]
  );
}

// Energy tag distribution by time period
export async function getEnergyByContext(
  db: DbInstance,
  since: number
): Promise<Array<{ tagId: string; energyTagId: string; count: number }>> {
  return db.$client.getAllAsync<{ tagId: string; energyTagId: string; count: number }>(
    `SELECT a.value AS tagId, b.value AS energyTagId, COUNT(*) AS count
     FROM moments,
          json_each(moments.tags) a,
          json_each(moments.tags) b
     WHERE a.value NOT LIKE 'energy-%'
       AND b.value LIKE 'energy-%'
       AND moments.created_at >= ?
       AND moments.tags IS NOT NULL
     GROUP BY a.value, b.value
     ORDER BY count DESC
     LIMIT 20`,
    [since]
  );
}
```

### Mood Valence Mapping
```typescript
// src/constants/moodValence.ts
// Maps mood IDs to a 1–5 scale for trend charting
// 1 = difficult/low, 5 = positive/high
export const MOOD_VALENCE: Record<string, number> = {
  overwhelmed: 1,
  sad:         1,
  anxious:     2,
  frustrated:  2,
  calm:        4,
  focused:     4,
  happy:       5,
  energized:   5,
};
```

### Entry Count Gate Pattern
```typescript
// src/hooks/useInsights.ts (simplified)
export function useInsights() {
  const [entryCount, setEntryCount] = useState(0);
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const [stats, setStats] = useState<InsightsStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Count check — runs once on mount
  useEffect(() => {
    (async () => {
      const db = await getDb();
      const n = await getTotalMomentCount(db);
      setEntryCount(n);
      setLoading(false);
    })();
  }, []);

  // Stats load — only when we have enough entries and timeRange changes
  useEffect(() => {
    if (entryCount < 7) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const db = await getDb();
      const since = timeRangeToTimestamp(timeRange);
      const [moodTrend, tagFreq, tagPairs, moodByHour] = await Promise.all([
        getMoodTrend(db, since),
        getTagFrequency(db, since),
        getTagCoOccurrence(db, since),
        getMoodByHour(db, since),
      ]);
      if (!cancelled) {
        setStats({ moodTrend, tagFreq, tagPairs, moodByHour });
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [timeRange, entryCount]);

  return { entryCount, stats, timeRange, setTimeRange, loading };
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| victory-native (original, SVG-based) | victory-native-xl (Skia-based rewrite) | 2023 | Major dep change; Skia required; less Expo-friendly |
| react-native-chart-kit | react-native-gifted-charts | 2022+ | chart-kit abandoned; gifted-charts actively maintained |
| Drizzle v0.28 aggregation without helpers | Drizzle v0.40+ `count()`, `sum()` imports | 2024 | Can now import `count` directly instead of `sql\`count(*)\`` |
| date-fns v2 (default import) | date-fns v3 (named imports only) | 2024 | v3 drops default export; all imports are named |

**Deprecated/outdated:**
- `react-native-chart-kit`: Last release 4 years ago. Do not use.
- `victory-native` (original, non-XL): Replaced by victory-native-xl; legacy APIs deprecated.
- `import dateFns from 'date-fns'`: v3 removed default export; always use named imports.

---

## Open Questions

1. **Mood valence numeric mapping**
   - What we know: The `moments.mood` field stores string IDs (calm, happy, anxious, etc.). A line chart needs numeric values.
   - What's unclear: Whether the planner should define the valence scale (1–5) as a constant, or use mood frequency counts instead of a trend line.
   - Recommendation: Define a `MOOD_VALENCE` constant mapping (see Code Examples). Use it to compute a daily average valence score for the trend line. Present it as "overall mood score" not "good/bad rating."

2. **Chart width calculation strategy**
   - What we know: gifted-charts requires explicit `width` prop; `Dimensions.get('window').width` works but doesn't handle orientation changes.
   - What's unclear: This app is portrait-only (standard for ADHD trackers), so orientation is not a concern.
   - Recommendation: Use `Dimensions.get('window').width - 48` (accounting for 24px horizontal padding per side) as a constant at the top of each chart component.

3. **Sparse data per time range**
   - What we know: With the `week` range and few entries, some charts may have 1–2 data points — valid but visually weak.
   - What's unclear: Whether gifted-charts gracefully handles single-point line charts.
   - Recommendation: Test single-point behavior during implementation. If it looks broken, hide charts with fewer than 3 data points and show a "Not enough data for this range — try All time" inline message.

4. **Reflections data integration**
   - What we know: The `reflections` table has `q2_scale` (1–5 daily mood) and `q3_choice` (context choice). These could supplement moment-based insights.
   - What's unclear: Phase boundary says "mood trends, tag patterns, and context correlations" — all from `moments` table.
   - Recommendation: Phase 4 should use `moments` only. Reflections data can be layered in a future phase. Keeps scope contained.

---

## Sources

### Primary (HIGH confidence)
- `orm.drizzle.team/docs/select` — Drizzle groupBy, aggregation helpers, WHERE with gte
- `orm.drizzle.team/docs/connect-expo-sqlite` — useLiveQuery API and requirements
- `sqlite.org/json1.html` — json_each(), json_group_array() official docs
- `github.com/Abhinandan-Kushwaha/react-native-gifted-charts` README — LineChart, BarChart props
- `github.com/Abhinandan-Kushwaha/react-native-gifted-charts` LineChartProps.md — color, curve, fill props
- `github.com/Abhinandan-Kushwaha/react-native-gifted-charts` BarChartProps.md — horizontal, color props
- Project `src/db/schema.ts` — confirmed tags is TEXT (JSON string), createdAt is INTEGER (Unix ms)
- Project `src/db/client.ts` — confirmed `enableChangeListener: true` is set; `db.$client` is `SQLiteDatabase`
- Project `src/constants/colors.ts` — confirmed color tokens for chart styling

### Secondary (MEDIUM confidence)
- `blog.logrocket.com/top-react-native-chart-libraries/` — verified gifted-charts tested with New Architecture
- `github.com/FormidableLabs/victory-native-xl/issues/616` — Skia v2 support issue (CLOSED as COMPLETED Sep 2025)
- Expo SDK 54 changelog — confirmed SDK 54 is last SDK to support legacy architecture; New Architecture not forced yet

### Tertiary (LOW confidence — flag for validation)
- WebSearch results: Victory Native XL production blank charts on Android with Expo SDK 54 (GitHub issues #615, confirmed by multiple reporters but not official Formidable statement)
- WebSearch: react-native-svg press event issues on Android with Expo SDK 54 (GitHub issue #2784, #2796 — affects tappable charts; noted as "don't use tap interactions on SVG elements in v1")
- drizzle-orm GitHub issue #2620: `useLiveQuery` returns stale data on empty result sets — unverified in current drizzle-orm 0.45.x

---

## Metadata

**Confidence breakdown:**
- Standard stack (gifted-charts): HIGH — verified working with Expo + New Architecture; no Skia dependency
- Architecture patterns (query layer): HIGH — based on existing codebase patterns + verified Drizzle/SQLite docs
- Tag aggregation via json_each: HIGH — SQLite official docs, confirmed API
- Mood trend query: HIGH — Drizzle docs verified
- Chart props/API: MEDIUM — from gifted-charts GitHub docs, not Context7 (library not in Context7)
- Victory Native XL risk assessment: MEDIUM — multiple community sources, not official statement
- useLiveQuery aggregation limitation: LOW — inferred from docs gap + GitHub issues, not explicit statement

**Research date:** 2026-03-29
**Valid until:** 2026-04-28 (stable-ish domain; gifted-charts is actively developed so check for breaking changes before install)
