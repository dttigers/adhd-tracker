# Phase 2: Capture and Privacy - Research

**Researched:** 2026-03-28
**Domain:** Offline-first SQLite data capture, virtualized lists, biometric privacy, React Native animations
**Confidence:** HIGH (core libraries verified via official docs and npm), MEDIUM (FTS5/Expo Go limitation, FlashList v2 new arch requirement)

---

## Summary

This phase builds the core data loop: capture form → SQLite storage → timeline list → privacy lock. Five distinct technical subsystems must be assembled: (1) expo-sqlite + Drizzle ORM for the data layer with FTS5 full-text search, (2) FlashList for the virtualized timeline, (3) react-native-reanimated for the expandable "Add details" section, (4) expo-local-authentication + expo-secure-store for the privacy lock, and (5) expo-haptics for save confirmation.

**Critical finding:** SQLCipher encryption AND FTS5 full-text search AND Face ID biometrics ALL require a custom development build — none work in Expo Go. This is the most important architectural decision for this phase. The team must decide whether to develop with a dev build from day one, or build Phase 2 in two passes (Expo Go first without encryption/FTS, then enable with dev build). The recommended approach is to build with a dev build via `expo run:ios` / `expo run:android` throughout Phase 2 since the privacy requirements (PRIV-03, PRIV-04) are non-negotiable.

**FlashList v2.0.2** (what `npx expo install` pins for SDK 54) requires New Architecture. SDK 54 enables New Architecture by default, so this is compatible — but verify the project hasn't disabled it.

**Primary recommendation:** Build with EAS development build or local `expo run:ios` throughout Phase 2. Do not defer encryption to "later" — enabling SQLCipher on an existing unencrypted database requires deleting and recreating it, which breaks any data users have.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| expo-sqlite | 16.0.10 (SDK 54 pin) | SQLite database, FTS5, SQLCipher | Official Expo SDK module, bundled SQLite with FTS5 + encryption |
| drizzle-orm | ^0.45.2 | Type-safe ORM, migrations, live queries | Purpose-built Expo SQLite adapter, `useLiveQuery` hook, migration bundler |
| drizzle-kit | ^0.31.10 (dev) | Schema-to-SQL migration generation | CLI companion for drizzle-orm, `driver: 'expo'` dialect support |
| @shopify/flash-list | 2.0.2 (SDK 54 pin) | Virtualized timeline list | Zero blank cells, SDK 54 compatible, Expo Go included |
| expo-local-authentication | latest SDK 54 | Face ID / fingerprint / PIN fallback | Official Expo module, cross-platform biometric auth |
| expo-secure-store | latest SDK 54 | Encrypted key-value storage for PIN hash + SQLite key | OS keychain/keystore backend, hardware-backed |
| expo-haptics | latest SDK 54 | Haptic feedback on save | Official Expo module, Taptic Engine on iOS |
| react-native-reanimated | 4.1.7 (already installed) | Expandable section animation, lock overlay animation | Already in project, accordion pattern verified |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @expo/react-native-action-sheet | 4.1.1 | Long-press context menu (Edit/Delete) | Pure JS fallback works in Expo Go; use for entry actions |
| babel-plugin-inline-import | latest | Import .sql migration files in Metro | Required for Drizzle migrations in Expo |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @expo/react-native-action-sheet | Zeego ContextMenu | Zeego uses native modules (not Expo Go compatible), delivers nicer iOS native context menu feel — switch post-dev-build if desired |
| drizzle-orm | Raw expo-sqlite | Drizzle adds type safety and useLiveQuery; raw sqlite is fine but more boilerplate |
| FlashList | FlatList | FlashList v2 requires New Architecture; FlatList always works but has blank cell issues on long lists |

**Installation (new packages only):**
```bash
npx expo install expo-sqlite expo-local-authentication expo-secure-store expo-haptics
npm install drizzle-orm
npm install -D drizzle-kit babel-plugin-inline-import
npx expo install @shopify/flash-list
npm install @expo/react-native-action-sheet
```

Note: `expo install` resolves the SDK-compatible version. Use it for all Expo SDK packages.

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── db/
│   ├── client.ts            # openDatabaseSync + drizzle() + SQLCipher key
│   ├── schema.ts            # sqliteTable definitions (moments, tags)
│   ├── migrations.ts        # Drizzle migrations import (bundled .sql files)
│   └── queries/
│       ├── moments.ts       # CRUD + FTS5 search queries
│       └── tags.ts          # Tag queries
├── components/
│   ├── capture/
│   │   ├── CaptureCard.tsx          # Main capture form card
│   │   ├── MoodPicker.tsx           # Horizontal emoji row
│   │   ├── TagChips.tsx             # Category chip rows
│   │   └── AddDetailsSection.tsx   # Expandable accordion wrapper
│   ├── timeline/
│   │   ├── Timeline.tsx             # FlashList with section headers
│   │   ├── TimelineEntry.tsx        # Entry card (collapsed)
│   │   ├── TimelineEntryExpanded.tsx # Entry card (expanded)
│   │   └── SearchBar.tsx            # FTS5 search input
│   └── privacy/
│       ├── LockOverlay.tsx          # Full-screen auth prompt overlay
│       └── useLockGuard.ts          # AppState listener + auth logic
├── hooks/
│   ├── useMoments.ts        # useLiveQuery wrapper for timeline
│   └── usePrivacyLock.ts    # Lock state + biometric auth
└── constants/
    └── tags.ts              # Predefined tag definitions by category
```

### Pattern 1: Drizzle ORM Setup with expo-sqlite + SQLCipher

**What:** Open database with SQLCipher key immediately, then pass to Drizzle.
**When to use:** App startup, before any data access.

```typescript
// src/db/client.ts
// Source: https://orm.drizzle.team/docs/connect-expo-sqlite + expo-sqlite docs

import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as schema from './schema';

const DB_KEY_STORE_KEY = 'db_encryption_key';

async function getOrCreateDbKey(): Promise<string> {
  let key = await SecureStore.getItemAsync(DB_KEY_STORE_KEY);
  if (!key) {
    // Generate a random key on first launch
    key = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    await SecureStore.setItemAsync(DB_KEY_STORE_KEY, key);
  }
  return key;
}

// Call once at app startup (in _layout.tsx)
export async function initDb() {
  const key = await getOrCreateDbKey();
  const expo = openDatabaseSync('adhd.db', { enableChangeListeners: true });
  await expo.execAsync(`PRAGMA key = '${key}'`);
  return drizzle(expo, { schema });
}
```

**CRITICAL:** `useSQLCipher: true` must be in app.json plugins for SQLCipher to be compiled in. Without this config, the `PRAGMA key` call silently does nothing — the database is unencrypted.

```json
// app.json — add to plugins array
["expo-sqlite", {
  "enableFTS": true,
  "useSQLCipher": true
}]
```

### Pattern 2: Drizzle Schema + FTS5 Migration

**What:** Define schema with Drizzle, but create FTS5 virtual table via raw SQL in migration.
**When to use:** Drizzle does NOT support `CREATE VIRTUAL TABLE` natively — use raw SQL migration.

```typescript
// src/db/schema.ts
// Source: https://orm.drizzle.team/docs/connect-expo-sqlite

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const moments = sqliteTable('moments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  text: text('text').notNull(),
  mood: text('mood'),                    // single emoji string
  tags: text('tags'),                    // JSON array of tag ids
  adhdCategoryId: text('adhd_category_id'), // background only, not shown in UI
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

// FTS5 virtual table — defined in migration SQL, NOT in Drizzle schema
// Drizzle schema only tracks the real table; FTS is managed separately
```

```sql
-- drizzle/0000_initial.sql (manually written or post-generate edit)
CREATE TABLE moments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  mood TEXT,
  tags TEXT,
  adhd_category_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- FTS5 virtual table — content table mirrors `moments`
CREATE VIRTUAL TABLE moments_fts USING fts5(
  text,
  content='moments',
  content_rowid='id'
);

-- Triggers to keep FTS index in sync
CREATE TRIGGER moments_ai AFTER INSERT ON moments BEGIN
  INSERT INTO moments_fts(rowid, text) VALUES (new.id, new.text);
END;

CREATE TRIGGER moments_ad AFTER DELETE ON moments BEGIN
  INSERT INTO moments_fts(moments_fts, rowid, text) VALUES ('delete', old.id, old.text);
END;

CREATE TRIGGER moments_au AFTER UPDATE ON moments BEGIN
  INSERT INTO moments_fts(moments_fts, rowid, text) VALUES ('delete', old.id, old.text);
  INSERT INTO moments_fts(rowid, text) VALUES (new.id, new.text);
END;
```

### Pattern 3: Drizzle Migrations with useMigrations

**What:** Bundle SQL migration files into the app, run on startup.
**When to use:** Every app launch — migrations are idempotent.

```typescript
// src/db/migrations.ts
import migrations from '../../drizzle/migrations'; // auto-generated by drizzle-kit

// babel.config.js must include babel-plugin-inline-import for .sql files:
// plugins: [['inline-import', { extensions: ['.sql'] }]]

// drizzle.config.ts
export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
};
```

```typescript
// In your root _layout.tsx or db init
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../drizzle/migrations';

const { success, error } = useMigrations(db, migrations);
```

### Pattern 4: FlashList with Day-Grouped Sections

**What:** FlashList doesn't have a SectionList component — flatten sections into a mixed data array.
**When to use:** The timeline with "Today / Yesterday / March 25" headers.

```typescript
// Source: https://shopify.github.io/flash-list/docs/guides/section-list/

type TimelineItem = { type: 'header'; title: string } | { type: 'entry'; data: Moment };

function buildTimelineData(moments: Moment[]): TimelineItem[] {
  // Group by day, interleave headers
  const result: TimelineItem[] = [];
  let currentDay = '';
  for (const moment of moments) {
    const day = formatDay(moment.createdAt); // "Today", "Yesterday", "March 25"
    if (day !== currentDay) {
      result.push({ type: 'header', title: day });
      currentDay = day;
    }
    result.push({ type: 'entry', data: moment });
  }
  return result;
}

// Sticky header indices
const stickyHeaderIndices = data
  .map((item, index) => (item.type === 'header' ? index : null))
  .filter((i): i is number => i !== null);

<FlashList
  data={data}
  renderItem={({ item }) =>
    item.type === 'header'
      ? <DayHeader title={item.title} />
      : <TimelineEntry moment={item.data} />
  }
  getItemType={(item) => item.type}
  stickyHeaderIndices={stickyHeaderIndices}
  estimatedItemSize={80}
  keyExtractor={(item, index) =>
    item.type === 'header' ? `header-${item.title}` : String(item.data.id)
  }
/>
```

### Pattern 5: Expandable "Add Details" Section

**What:** Animate height from 0 to content height using Reanimated `onLayout` measurement pattern.
**When to use:** The "Add details" accordion in the capture form.

```typescript
// Source: https://docs.swmansion.com/react-native-reanimated/examples/accordion/

import Animated, {
  useSharedValue,
  useDerivedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

function AddDetailsSection({ isExpanded }: { isExpanded: SharedValue<boolean> }) {
  const height = useSharedValue(0);
  const derivedHeight = useDerivedValue(() =>
    withTiming(height.value * Number(isExpanded.value), { duration: 250 })
  );
  const animatedStyle = useAnimatedStyle(() => ({
    height: derivedHeight.value,
    overflow: 'hidden',
  }));

  return (
    <Animated.View style={animatedStyle}>
      <View
        onLayout={(e) => { height.value = e.nativeEvent.layout.height; }}
        style={{ position: 'absolute', width: '100%' }}
      >
        {/* MoodPicker + TagChips */}
      </View>
    </Animated.View>
  );
}
```

### Pattern 6: Privacy Lock with AppState + expo-local-authentication

**What:** Show lock overlay on app foreground if lock is enabled and timeout has passed.
**When to use:** Implement as a provider/hook that wraps the entire app.

```typescript
// Source: expo-local-authentication docs + AppState React Native docs

import { AppState, AppStateStatus } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const LOCK_ENABLED_KEY = 'privacy_lock_enabled';
const LOCK_TIMEOUT_KEY = 'privacy_lock_timeout_ms';
const LAST_BACKGROUND_KEY = 'privacy_last_background';

const DEFAULT_TIMEOUT_MS = 60_000; // 1 minute

async function shouldShowLock(): Promise<boolean> {
  const enabled = await SecureStore.getItemAsync(LOCK_ENABLED_KEY);
  if (enabled !== 'true') return false;
  const lastBg = await SecureStore.getItemAsync(LAST_BACKGROUND_KEY);
  if (!lastBg) return true; // first launch
  const timeoutMs = parseInt(await SecureStore.getItemAsync(LOCK_TIMEOUT_KEY) ?? String(DEFAULT_TIMEOUT_MS));
  return Date.now() - parseInt(lastBg) > timeoutMs;
}

async function authenticate(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  if (hasHardware && isEnrolled) {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock to continue',
      fallbackLabel: 'Use PIN',
      disableDeviceFallback: false, // false = allow device PIN/password fallback
    });
    return result.success;
  }
  // Fall through to PIN UI if biometrics unavailable
  return false;
}
```

**Lock trigger recommendation (Claude's Discretion):** Use a 60-second background timeout (not every launch). This balances security with low friction — the 15-second capture promise is broken if users must re-auth constantly. Store the timeout duration in SecureStore so it's configurable from Settings.

### Pattern 7: Long-Press Context Menu with @expo/react-native-action-sheet

**What:** Show Edit/Delete options on long press. Pure JS implementation works in Expo Go.
**When to use:** Timeline entry long press.

```typescript
// Source: https://github.com/expo/react-native-action-sheet

import { useActionSheet } from '@expo/react-native-action-sheet';

function TimelineEntry({ moment, onEdit, onDelete }: Props) {
  const { showActionSheetWithOptions } = useActionSheet();

  const handleLongPress = () => {
    showActionSheetWithOptions(
      {
        options: ['Edit', 'Delete', 'Cancel'],
        destructiveButtonIndex: 1,
        cancelButtonIndex: 2,
        title: moment.text.slice(0, 50),
      },
      (index) => {
        if (index === 0) onEdit(moment);
        if (index === 1) onDelete(moment.id);
      }
    );
  };

  return (
    <Pressable onLongPress={handleLongPress}>
      {/* entry content */}
    </Pressable>
  );
}

// In app/_layout.tsx, wrap with provider:
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
// <ActionSheetProvider><Stack /></ActionSheetProvider>
```

### Pattern 8: FTS5 Search Query via Raw SQL

**What:** Drizzle doesn't model FTS5 tables — use `db.$client.getAllAsync()` for FTS queries.
**When to use:** Search bar input in timeline.

```typescript
// Source: SQLite FTS5 docs + expo-sqlite docs

async function searchMoments(db: ExpoSQLiteDatabase, query: string): Promise<Moment[]> {
  if (!query.trim()) {
    return db.select().from(moments).orderBy(desc(moments.createdAt)).all();
  }
  // Use expo-sqlite raw client for FTS5
  const rawClient = db.$client; // access underlying expo-sqlite instance
  const results = await rawClient.getAllAsync(
    `SELECT m.* FROM moments m
     JOIN moments_fts fts ON m.id = fts.rowid
     WHERE moments_fts MATCH ?
     ORDER BY rank`,
    [`${query}*`] // trailing * for prefix matching
  );
  return results as Moment[];
}
```

### Anti-Patterns to Avoid

- **Defining FTS5 tables in Drizzle schema:** Drizzle will try to manage it as a regular table and break it with `db push`. Keep FTS5 tables in raw SQL migrations only.
- **Setting SQLCipher PRAGMA after first query:** The PRAGMA key must be the FIRST statement executed after opening. If any query runs first, the key is rejected.
- **Opening the database with a key when data was previously stored without one:** This causes "file is not a database" error. Enable encryption before storing any user data.
- **Using FlashList without `getItemType` for heterogeneous lists:** Without distinct types for headers vs entries, recycled cells render incorrectly.
- **Storing PIN as plaintext in SecureStore:** Store a bcrypt/SHA-256 hash of the PIN, not the PIN itself. The encryption key for SQLCipher should be separate from the app-lock PIN.
- **Calling `authenticateAsync` in a tight loop on failure:** iOS locks out biometrics after repeated failures. Let the OS handle the lockout — don't retry programmatically.
- **Using `AppState.addEventListener` without cleanup:** Memory leak. Always return the `remove()` function from useEffect.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Virtualized list with blank cells | Custom FlatList with getItem | FlashList v2 | Blank cell elimination is hard; FlashList solves it |
| Full-text search index | Manual LIKE queries | FTS5 virtual table + triggers | LIKE is O(n); FTS5 is indexed with relevance ranking |
| Database migrations | Manual version tracking in AsyncStorage | Drizzle migrations + useMigrations | Handles upgrade paths, idempotent, TypeScript-generated |
| Encrypted key storage | AsyncStorage with custom XOR | expo-secure-store | OS keychain/keystore has hardware-backed security |
| Biometric auth flow | Custom TouchID/FaceID native module | expo-local-authentication | Permission handling, error codes, platform differences |
| Haptic feedback | Vibration API | expo-haptics | Platform-correct haptic patterns, Taptic Engine on iOS |
| Accordion height animation | CSS max-height transitions | Reanimated useSharedValue + onLayout | max-height causes clipping; onLayout-measured height is correct |

**Key insight:** Every item in this list has a hidden complexity cliff. FTS5 alone requires trigger management, tokenizer configuration, and rowid alignment. These are solved problems — use the solutions.

---

## Common Pitfalls

### Pitfall 1: SQLCipher Key Applied Too Late

**What goes wrong:** Database opens successfully but data is stored unencrypted; encryption PRAGMA has no effect.
**Why it happens:** Any SQL operation before `PRAGMA key` leaves the DB unencrypted. Async initialization patterns can run queries before the key is set.
**How to avoid:** Make `PRAGMA key` the first call in `openDatabaseSync` initialization. Use a synchronous init wrapper that sets the key before the Drizzle client is exposed to the rest of the app.
**Warning signs:** DB file can be opened in SQLiteViewer without a password.

### Pitfall 2: SQLCipher Requires Dev Build — Not Expo Go

**What goes wrong:** `useSQLCipher: true` in app.json does nothing in Expo Go. Testing with Expo Go gives false confidence that encryption is working.
**Why it happens:** Expo Go uses pre-compiled binaries. Config plugins that compile native code (SQLCipher, FTS5 native compile flags) are ignored.
**How to avoid:** Build with `expo run:ios` or EAS dev build from Phase 2 start. Test encryption in the actual build, not Expo Go.
**Warning signs:** No error in Expo Go — it silently ignores the PRAGMA key.

### Pitfall 3: Face ID Also Requires Dev Build

**What goes wrong:** `LocalAuthentication.authenticateAsync` only shows PIN prompt in Expo Go, never Face ID.
**Why it happens:** Expo Go lacks the `NSFaceIDUsageDescription` entitlement and Face ID capability.
**How to avoid:** Add to `app.json`: `"ios": { "infoPlist": { "NSFaceIDUsageDescription": "Protect your journal" } }`. Test Face ID in dev build or Expo Go simulator (which approximates it).
**Warning signs:** Only system PIN prompt appears, never Face ID.

### Pitfall 4: FTS5 Triggers Not Maintained on Edit/Delete

**What goes wrong:** Search works initially but returns stale results after editing or deleting entries.
**Why it happens:** FTS5 content tables are a read-side optimization — the source-of-truth is `moments`. Without UPDATE/DELETE triggers, the FTS index diverges.
**How to avoid:** Define all three triggers (INSERT, UPDATE, DELETE) in the initial migration. Test by editing an entry and immediately searching for the old text.
**Warning signs:** Deleted entries still appear in search results.

### Pitfall 5: FlashList v2 Requires New Architecture

**What goes wrong:** App crashes or FlashList is blank when New Architecture is disabled.
**Why it happens:** FlashList v2 is a ground-up rewrite for New Architecture only.
**How to avoid:** Confirm `newArchEnabled: true` in app.json (it's the SDK 54 default — just don't disable it). If New Architecture was disabled in Phase 1 for any reason, use FlashList v1 instead.
**Warning signs:** Crash on FlashList render, or check the Expo SDK 54 new architecture guide.

### Pitfall 6: Drizzle Migration Files Must Be Bundled

**What goes wrong:** `useMigrations` throws "Cannot read property of undefined" or migration .sql files are not found.
**Why it happens:** Metro doesn't understand .sql file imports by default.
**How to avoid:** Add `babel-plugin-inline-import` with `{ extensions: ['.sql'] }` to `babel.config.js`. Generate migrations with `npx drizzle-kit generate` before building.
**Warning signs:** Import of migrations.ts succeeds but the SQL content is undefined.

### Pitfall 7: Lock Screen Race Condition on Cold Launch

**What goes wrong:** Brief flash of app content before lock overlay appears.
**Why it happens:** AppState check is async; the tab layout renders before the lock promise resolves.
**How to avoid:** Initialize lock state synchronously or show the lock overlay immediately and remove it only after successful auth. Use a `isAuthChecked` boolean — render nothing (or a splash) until auth check completes.
**Warning signs:** Content flickers briefly on cold launch with lock enabled.

### Pitfall 8: expo-secure-store 2048-byte Limit on iOS

**What goes wrong:** `setItemAsync` silently fails or throws for large values on some iOS versions.
**Why it happens:** Historical iOS keychain limitation of ~2048 bytes for a single item.
**How to avoid:** Store only small values in SecureStore: a UUID key for SQLCipher (< 64 bytes), a PIN hash (< 128 bytes), and a boolean flag. Never store full journal entries in SecureStore.
**Warning signs:** `setItemAsync` returns undefined but `getItemAsync` returns null.

---

## Code Examples

### Haptic Confirmation on Save

```typescript
// Source: https://docs.expo.dev/versions/latest/sdk/haptics/
import * as Haptics from 'expo-haptics';

async function handleSave() {
  // Save to DB...
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  // Wait ~1 second, then reset form
}
```

### useLiveQuery for Reactive Timeline

```typescript
// Source: https://orm.drizzle.team/docs/connect-expo-sqlite
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

function Timeline() {
  const { data: moments } = useLiveQuery(
    db.select().from(momentsTable).orderBy(desc(momentsTable.createdAt))
  );
  const timelineData = buildTimelineData(moments ?? []);
  // ...render FlashList
}
```

### SecureStore PIN Hash Storage

```typescript
// Store a hashed PIN (not plaintext)
import * as Crypto from 'expo-crypto'; // needs separate install: npx expo install expo-crypto
import * as SecureStore from 'expo-secure-store';

async function setPIN(pin: string) {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin
  );
  await SecureStore.setItemAsync('app_pin_hash', hash);
}

async function verifyPIN(input: string): Promise<boolean> {
  const stored = await SecureStore.getItemAsync('app_pin_hash');
  if (!stored) return false;
  const inputHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    input
  );
  return inputHash === stored;
}
```

Note: `expo-crypto` is not yet in the project — add it for PIN hashing.

### FlashList estimatedItemSize Calculation

```typescript
// Entry preview cards are ~80px, headers are ~40px.
// Run the FlashList warning logger to tune this value.
<FlashList
  data={data}
  estimatedItemSize={80}
  // FlashList will warn in dev if estimate is far off
/>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| expo-sqlite/legacy (deprecated) | expo-sqlite v16+ async API | SDK 50 | openDatabaseAsync, prepared statements, no more callback API |
| expo-sqlite without Drizzle | drizzle-orm/expo-sqlite adapter | 2023 | useLiveQuery, type-safe schema, migration bundling |
| FlashList v1 (old arch) | FlashList v2 (new arch only) | March 2026 | Faster, no blank cells, New Arch required |
| Zeego/native context menu | @expo/react-native-action-sheet (Expo Go) | — | ActionSheet works in Expo Go; native menus require dev build |
| FlatList for long lists | FlashList | 2022 | No blank cells, recycling is correct |
| SQLite LIKE for search | FTS5 virtual table | SQLite 3.9 (2015) | Full-text index with relevance ranking |

**Deprecated/outdated:**
- `expo-sqlite` legacy synchronous callback API: replaced by async/sync promise API in v11+. Do not use.
- `openDatabase()` (old API): replaced by `openDatabaseAsync()` / `openDatabaseSync()`. Do not use.

---

## Claude's Discretion Recommendations

### Search Bar Placement
**Recommendation: Sticky at the top of the Timeline tab.** A pull-to-reveal pattern adds friction for frequent searchers. Given ADHD users may rely heavily on search to find past entries, make it always visible but visually lightweight (thin input, secondary styling). Use FTS5 prefix matching (`query*`) so results appear as the user types.

### Custom Tags vs Predefined Only
**Recommendation: Predefined only for Phase 2.** Custom tags introduce a tag management UI (create, rename, delete) and complicate Phase 4 insights — an open-ended tag set is harder to aggregate. The four predefined categories (location, activity, people, energy level) with ~4-6 chips each gives ~20 total options. If Phase 4 analytics need consistent vocabulary, predefined tags are strongly preferable. Users can always add free text in the moment description.

### Lock Timeout Duration
**Recommendation: 60-second default, configurable in Settings (30s / 1min / 5min / Never re-lock).** Every-launch re-auth breaks the 15-second capture promise — if a user opens the app quickly after closing it, they should not be re-locked. A 1-minute window is secure enough for the threat model (lost/unattended phone) without being annoying. Store preference in SecureStore alongside the PIN hash.

### Privacy Toggle Placement
**Recommendation: Settings only.** Onboarding is for orientation, not security setup. Users who want privacy lock will find it in Settings. Showing it during onboarding creates anxiety ("is this not safe?") at first use. Link to a "Privacy & Security" settings section.

### Save Button Design
**Recommendation: Full-width primary CTA at the bottom of the capture card.** Label: "Log it" (warm, action-oriented, not clinical "Submit"). Disable when text field is empty. Show subtle loading state during DB write (< 200ms typically, but show a spinner as a placeholder). After save: haptic + form reset after 800ms delay.

---

## Open Questions

1. **New Architecture confirmation**
   - What we know: SDK 54 enables New Architecture by default; project app.json does not disable it
   - What's unclear: Whether Phase 1 implementation has any old-arch dependencies that would require disabling New Architecture
   - Recommendation: Run `npx expo run:ios` and check for New Architecture-related warnings before installing FlashList v2

2. **Dev build workflow decision**
   - What we know: SQLCipher, FTS5, and Face ID ALL require a dev build (not Expo Go)
   - What's unclear: Whether the team prefers EAS dev build or local `expo run:ios`
   - Recommendation: Plan for local dev build with `expo run:ios` from Phase 2 start. EAS is an option but adds build queue latency.

3. **PIN keypad UI component**
   - What we know: PRIV-01 requires a PIN lock; expo-local-authentication handles biometric + device passcode fallback
   - What's unclear: Whether a custom PIN keypad (4-digit, visual keypad) is needed, or if the device's native passcode screen (via `disableDeviceFallback: false`) is sufficient
   - Recommendation: Use device native passcode screen as the PIN fallback (it's free, secure, and familiar). Only build a custom PIN screen if the team wants a PIN independent from the device lock code.

4. **expo-crypto for PIN hashing**
   - What we know: SHA-256 hashing requires expo-crypto, not yet in project
   - What's unclear: Whether PIN is stored as plaintext hash or bcrypt
   - Recommendation: SHA-256 is sufficient for a 4-6 digit PIN (rainbow tables exist for short PINs, but the data is on-device and rate-limiting is handled by the lock UI). Install expo-crypto.

---

## Sources

### Primary (HIGH confidence)
- `https://docs.expo.dev/versions/v54.0.0/sdk/sqlite/` — SQLite config plugin options, SQLCipher setup, FTS enablement, Expo Go limitations
- `https://docs.expo.dev/versions/latest/sdk/local-authentication/` — authenticateAsync API, Face ID Expo Go limitation
- `https://docs.expo.dev/versions/latest/sdk/haptics/` — notificationAsync, ImpactFeedbackStyle, NotificationFeedbackType
- `https://docs.expo.dev/versions/latest/sdk/securestore/` — setItemAsync/getItemAsync, 2048-byte limit, requireAuthentication option
- `https://orm.drizzle.team/docs/connect-expo-sqlite` — drizzle() adapter, openDatabaseSync, useLiveQuery, useMigrations
- `https://shopify.github.io/flash-list/docs/guides/section-list/` — FlashList SectionList migration pattern, stickyHeaderIndices
- `https://docs.swmansion.com/react-native-reanimated/examples/accordion/` — accordion accordion pattern, useSharedValue + onLayout
- `https://github.com/expo/react-native-action-sheet` — ActionSheet API, ActionSheetProvider, v4.1.1
- npm `@shopify/flash-list` installed via `npx expo install` = v2.0.2 confirmed

### Secondary (MEDIUM confidence)
- `https://github.com/expo/expo/issues/34891` — SQLCipher dev build requirement confirmed (issue marked completed)
- `https://github.com/drizzle-team/drizzle-orm/issues/2046` — FTS5 virtual table not supported in Drizzle schema (open issue, workaround: raw SQL migration)
- WebSearch: SDK 54 New Architecture enabled by default, confirmed by multiple sources

### Tertiary (LOW confidence)
- WebSearch: AppState background detection for lock timeout — community pattern, not official docs
- WebSearch: PIN hashing with SHA-256 — security community recommendation, standard practice

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions confirmed via `npx expo install` and npm show
- Architecture: HIGH — patterns verified against official docs
- FTS5/SQLCipher Expo Go limitation: HIGH — confirmed via expo github issue (resolved) and expo docs
- Pitfalls: MEDIUM/HIGH — most verified against official docs or official GitHub issues
- PIN keypad UI: LOW — depends on product decision (device native vs custom)

**Research date:** 2026-03-28
**Valid until:** 2026-04-28 (30 days — libraries are stable; Drizzle FTS5 support could land but no imminent ETA)
