# Phase 3: Sync and Reflection - Research

**Researched:** 2026-03-29
**Domain:** Cloud sync (Supabase + offline-first write queue), push notifications (expo-notifications), auth
**Confidence:** MEDIUM-HIGH overall (verified with official docs and cross-referenced sources; some auth-specific findings MEDIUM)

---

## Summary

Phase 3 has three distinct technical domains: (1) cloud sync with an offline-first SQLite write queue to Supabase, (2) push/local notifications via expo-notifications with user-scheduled daily reminders, and (3) Supabase authentication for opt-in sync sign-in.

**Sync** is hand-rolled using the outbox/write-queue pattern on top of the existing expo-sqlite + Drizzle setup. Supabase does not provide built-in offline sync — you must implement a local outbox table, idempotency keys, and exponential backoff yourself. Third-party abstractions (PowerSync, WatermelonDB, RxDB) are all viable but are overkill for a personal single-user app with simple data; keep it custom. Last-write-wins using `updated_at` timestamps is the right call for this domain.

**Notifications** for daily reflection reminders can use local scheduled notifications (not push notifications), which avoids the need for push tokens, Firebase, or APNs setup. Local scheduled notifications with `DAILY` trigger type work fine in Expo Go. Push notifications (remote) do NOT work in Expo Go from SDK 53/54 onward and require a development build. Since the requirement is a user-scheduled local reminder (no server-side trigger), use `scheduleNotificationAsync` with `DAILY` trigger — no remote push infrastructure needed.

**Auth** for sync sign-in: Email OTP (6-digit code, no deep link) is the recommended path for React Native. Traditional magic links (email link click) are problematic on mobile due to deep-linking complexity, email scanner pre-scanning consuming single-use links, and PKCE token exchange requirements. Email OTP sends a code the user types in — same Supabase `signInWithOtp()` API but without `emailRedirectTo`, displaying a code input form instead.

**Primary recommendation:** Implement outbox in SQLite, sync to Supabase via `supabase-js` upsert with `onConflict`, authenticate via Email OTP, schedule local daily notifications with DAILY trigger type, use `@react-native-community/netinfo` to gate sync on connectivity.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@supabase/supabase-js` | latest v2 | Supabase client — auth, DB upsert, realtime | Official SDK; handles token refresh, session persistence |
| `expo-notifications` | SDK 54 aligned | Schedule local daily notifications, request permission | Expo-native; no Firebase/APNs needed for local-only |
| `@react-native-community/netinfo` | latest | Detect online/offline state, trigger sync on reconnect | Community standard; Expo-listed |
| `expo-sqlite/localStorage/install` | bundled with expo-sqlite | localStorage polyfill for Supabase session persistence | Expo-recommended approach; avoids AsyncStorage limit issues |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `react-native-url-polyfill` | latest | URL global required by supabase-js | Required for supabase-js to work in React Native |
| `expo-secure-store` | already in project | Store auth session encryption key | Already used for DB key — reuse pattern |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom write queue | PowerSync | PowerSync is excellent but adds managed infra cost; overkill for single-user personal app |
| Custom write queue | WatermelonDB | WatermelonDB has its own schema/migration system — conflicts with existing Drizzle + expo-sqlite setup |
| Custom write queue | RxDB | RxDB has own adapter layer; adds complexity on top of already-established Drizzle setup |
| Email OTP | Magic links | Magic links require deep linking, PKCE token exchange, and are vulnerable to email scanner pre-scanning |
| Local notifications | Remote push | Remote push requires FCM/APNs, EAS setup, push tokens — unnecessary when server never initiates the notification |
| expo-notifications | notifee | notifee has richer Android channels but requires native build; expo-notifications is sufficient |

**Installation:**
```bash
npx expo install @supabase/supabase-js @react-native-community/netinfo expo-notifications react-native-url-polyfill
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── db/
│   ├── client.ts          # existing — add sync_queue and reflections tables
│   ├── schema.ts          # add syncQueue and reflections Drizzle tables
│   ├── migrations.ts      # add migration for new tables
│   └── migrations/
│       └── 0001_sync_reflection.sql
├── services/
│   ├── supabase.ts        # Supabase client singleton (new)
│   ├── sync/
│   │   ├── SyncManager.ts # orchestrates push/pull cycle
│   │   └── outbox.ts      # enqueue/dequeue helpers
│   └── notifications/
│       └── NotificationService.ts  # schedule, cancel, permission
├── hooks/
│   ├── useSync.ts         # exposes sync status to UI
│   └── useReflection.ts   # reflection wizard state
└── components/
    └── reflection/
        ├── ReflectionModal.tsx
        ├── ReflectionQuestion.tsx
        └── TodayDrawer.tsx
```

### Pattern 1: Outbox Write Queue
**What:** Every mutation (create/update/delete moment or reflection) is written atomically to the local SQLite outbox at the same time as the domain table. The outbox persists across app restarts. A SyncManager flushes the outbox when online.

**When to use:** All write operations that need to eventually reach Supabase.

**Outbox table DDL (add to `0001_sync_reflection.sql`):**
```sql
-- Outbox / write queue for cloud sync
CREATE TABLE IF NOT EXISTS sync_queue (
  id TEXT PRIMARY KEY,           -- UUID, generated client-side
  entity TEXT NOT NULL,          -- 'moment' | 'reflection'
  entity_id TEXT NOT NULL,       -- client UUID of the entity
  op TEXT NOT NULL,              -- 'upsert' | 'delete'
  payload TEXT NOT NULL,         -- JSON-stringified row data
  idempotency_key TEXT NOT NULL, -- e.g. 'moment:upsert:{uuid}'
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'done' | 'dead'
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER NOT NULL DEFAULT 0,  -- Unix ms
  created_at INTEGER NOT NULL    -- Unix ms
);

CREATE UNIQUE INDEX IF NOT EXISTS sync_queue_idem_idx
  ON sync_queue(idempotency_key);

CREATE INDEX IF NOT EXISTS sync_queue_status_idx
  ON sync_queue(status, next_attempt_at);

-- Reflections table
CREATE TABLE IF NOT EXISTS reflections (
  id TEXT PRIMARY KEY,           -- UUID, generated client-side
  date TEXT NOT NULL,            -- YYYY-MM-DD
  q1_open TEXT,                  -- open-ended warm prompt answer
  q2_scale INTEGER,              -- 1-5 scale answer
  q3_choice TEXT,                -- choice answer
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

**Atomic enqueue pattern (TypeScript):**
```typescript
// Source: verified pattern from https://dev.to/sathish_daggula/react-native-offline-sync-with-sqlite-queue-4975
async function saveMomentWithQueue(db: DbInstance, moment: InsertMoment) {
  const uuid = generateUUID(); // use crypto.randomUUID() or uuid library
  const idempotencyKey = `moment:upsert:${uuid}`;
  const now = Date.now();

  await db.$client.withExclusiveTransactionAsync(async (tx) => {
    // 1. Write to domain table
    await tx.execAsync(
      `INSERT OR REPLACE INTO moments (id, text, mood, tags, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [uuid, moment.text, moment.mood ?? null, moment.tags ?? null, now, now]
    );
    // 2. Enqueue to outbox
    await tx.execAsync(
      `INSERT OR IGNORE INTO sync_queue
         (id, entity, entity_id, op, payload, idempotency_key, status, attempts, next_attempt_at, created_at)
       VALUES (?, 'moment', ?, 'upsert', ?, ?, 'pending', 0, 0, ?)`,
      [generateUUID(), uuid, JSON.stringify(moment), idempotencyKey, now]
    );
  });
}
```

**NOTE:** The existing `moments` schema uses integer `id` (autoincrement). Phase 3 will need to migrate moments to use a UUID string `id` to support client-side ID generation required for outbox patterns. This is a SCHEMA MIGRATION CONCERN that the planner must address.

### Pattern 2: SyncManager — Flush with Exponential Backoff
**What:** Singleton service that processes the outbox, batches upserts to Supabase, marks done or reschedules with backoff.

**Example:**
```typescript
// Source: verified pattern from dev.to outbox article + Supabase upsert docs
const MAX_BACKOFF_MS = 15 * 60_000; // 15 min cap

async function flushOutbox(supabase: SupabaseClient, db: DbInstance) {
  const now = Date.now();
  const rows = await db.$client.getAllAsync<SyncQueueRow>(
    `SELECT * FROM sync_queue
     WHERE status = 'pending' AND next_attempt_at <= ?
     ORDER BY created_at ASC LIMIT 20`,
    [now]
  );

  for (const row of rows) {
    try {
      if (row.op === 'upsert') {
        const { error } = await supabase
          .from(row.entity + 's') // 'moments', 'reflections'
          .upsert(JSON.parse(row.payload), { onConflict: 'id' });
        if (error) throw error;
      } else if (row.op === 'delete') {
        const { error } = await supabase
          .from(row.entity + 's')
          .delete()
          .eq('id', row.entity_id);
        if (error) throw error;
      }
      // Mark done
      await db.$client.runAsync(
        `UPDATE sync_queue SET status = 'done' WHERE id = ?`, [row.id]
      );
    } catch (err) {
      const nextAttempt = now + Math.min(
        MAX_BACKOFF_MS,
        Math.pow(2, row.attempts) * 1000 // 1s, 2s, 4s, 8s... capped at 15min
      );
      await db.$client.runAsync(
        `UPDATE sync_queue
         SET attempts = attempts + 1, next_attempt_at = ?, status = ?
         WHERE id = ?`,
        [nextAttempt, row.attempts >= 10 ? 'dead' : 'pending', row.id]
      );
    }
  }
}
```

### Pattern 3: Supabase Client Initialization
**What:** Create a singleton Supabase client using the `expo-sqlite/localStorage/install` polyfill for session storage (Expo's recommended approach as of 2025/2026).

```typescript
// Source: https://docs.expo.dev/guides/using-supabase/
import 'expo-sqlite/localStorage/install';
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

**IMPORTANT:** `import 'expo-sqlite/localStorage/install'` must be the FIRST import in the file — it patches the global `localStorage`. The `detectSessionInUrl: false` is required for React Native (no browser URL bar).

### Pattern 4: Email OTP Authentication (Recommended)
**What:** User enters email → Supabase sends 6-digit OTP code → user enters code in app → authenticated. No deep linking required.

```typescript
// Source: Supabase docs + community verification
// Step 1: Request OTP
const { error } = await supabase.auth.signInWithOtp({ email });

// Step 2: Verify OTP code user enters
const { data, error } = await supabase.auth.verifyOtp({
  email,
  token: otpCode, // 6-digit string from user input
  type: 'email',
});
```

No `emailRedirectTo` = OTP code flow (not magic link). Supabase sends a 6-digit code, user enters it manually. No deep linking, no PKCE token exchange, no URL polyfill edge cases.

### Pattern 5: Daily Local Notification with DAILY Trigger
**What:** Schedule a local notification at a user-chosen time that repeats daily. Rotating content handled by cancelling and rescheduling with a pre-selected message from a pool.

```typescript
// Source: https://docs.expo.dev/versions/latest/sdk/notifications/
import * as Notifications from 'expo-notifications';

// Set handler at app root level
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Request permissions (iOS only needs explicit request)
async function requestNotificationPermission() {
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: false },
  });
  return status === 'granted';
}

// Schedule rotating daily notification
const WARM_PROMPTS = [
  "How did today feel?",
  "What's one thing that went well today?",
  "Take a moment — what's on your mind?",
  // ... more prompts
];

async function scheduleReflectionReminder(hour: number, minute: number) {
  // Cancel any existing reminder first
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Pick a starting prompt; rotation handled by rescheduling on each open
  const body = WARM_PROMPTS[Math.floor(Math.random() * WARM_PROMPTS.length)];

  await Notifications.scheduleNotificationAsync({
    identifier: 'daily-reflection',
    content: {
      title: "Time to reflect",
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}
```

**Rotating content note:** `DAILY` trigger repeats the same content forever. To rotate prompts, reschedule (`cancelAllScheduledNotificationsAsync` + new `scheduleNotificationAsync`) each time the user opens the app. The new body is picked randomly at schedule time.

### Pattern 6: NetInfo for Sync Gating
```typescript
// Source: https://docs.expo.dev/versions/latest/sdk/netinfo/
import NetInfo from '@react-native-community/netinfo';

// Subscribe — triggers sync on reconnect
NetInfo.addEventListener(state => {
  if (state.isConnected && state.isInternetReachable) {
    syncManager.triggerFlush();
  }
});

// One-time check
const state = await NetInfo.fetch();
if (state.isConnected) { /* sync */ }
```

### Supabase Schema (Cloud Postgres)
```sql
-- Enable RLS on all tables
ALTER TABLE moments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

-- moments table (mirrors local SQLite; uses UUID id)
CREATE TABLE moments (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  mood TEXT,
  tags TEXT,             -- JSON string, same as local
  created_at BIGINT NOT NULL,  -- Unix timestamp ms
  updated_at BIGINT NOT NULL
);

-- reflections table
CREATE TABLE reflections (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date TEXT NOT NULL,    -- YYYY-MM-DD
  q1_open TEXT,
  q2_scale INTEGER,
  q3_choice TEXT,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);

-- RLS policies (both tables identical pattern)
CREATE POLICY "users_own_moments" ON moments
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "users_own_reflections" ON reflections
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
```

**Last-write-wins conflict resolution:** On upsert, include `updated_at` in payload. Supabase upsert with `onConflict: 'id'` will overwrite older rows. Since this is a personal single-user app, true concurrent conflicts are extremely rare (user only has one device active at a time in practice). LWW is sufficient.

### Anti-Patterns to Avoid
- **Syncing without idempotency keys:** Retries will duplicate data on the server. Always include a unique key per mutation in the outbox.
- **Using `@react-native-async-storage/async-storage` as Supabase session storage without the localStorage polyfill:** The Expo-recommended path is `expo-sqlite/localStorage/install`; AsyncStorage works but has a 2 KB value limit that can cause issues with long JWTs.
- **Scheduling notifications without `setNotificationHandler`:** On iOS, foreground notifications will be silently dropped without a handler.
- **Using `signInWithOtp` with `emailRedirectTo` in React Native:** This triggers magic link flow which has deep-linking problems. Omit `emailRedirectTo` to get OTP code flow.
- **Hard-deleting rows from moments:** Cloud sync requires soft deletes or delete tombstones in the outbox so offline clients that haven't synced yet can receive the deletion.
- **Assuming integer autoincrement IDs for sync:** The existing `moments.id` is `INTEGER AUTOINCREMENT`. Cloud sync requires client-generated UUIDs so the same ID exists in both local SQLite and remote Postgres. This requires a schema migration.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Session persistence for Supabase auth | Custom token storage | `expo-sqlite/localStorage/install` polyfill | Official Expo-recommended; handles JWT storage reliably |
| Network connectivity detection | Polling with setInterval | `@react-native-community/netinfo` addEventListener | Native callbacks; handles airplane mode, WiFi/cell transitions correctly |
| OTP email delivery | Custom email | Supabase Auth built-in | Free, configured in dashboard, handles rate limiting |
| Push infrastructure for local reminder | FCM/APNs server pipeline | `expo-notifications` local DAILY trigger | Local notifications need no server; avoids Firebase/APNs entirely |
| Conflict resolution for personal data | CRDT / vector clocks | Last-write-wins via `updated_at` | Personal app, single user — LWW is sufficient and vastly simpler |
| RLS access control | App-level authorization | Supabase RLS policies (`auth.uid()`) | Database-enforced; the only safe approach for direct API access |

**Key insight:** The biggest hand-rolling risk here is outbox persistence. The pattern is proven and simple once you understand atomic dual-write (domain + outbox in same transaction) + idempotency keys + LWW. The libraries that abstract this (WatermelonDB, RxDB) would require replacing the existing Drizzle + expo-sqlite foundation, which is a poor trade.

---

## Common Pitfalls

### Pitfall 1: Integer ID vs UUID (CRITICAL for this project)
**What goes wrong:** Existing `moments.id` is `INTEGER PRIMARY KEY AUTOINCREMENT`. Cloud sync requires client-generated UUIDs so a locally-created row has a stable ID before it reaches the server. If you sync with integer IDs, you get ID collisions across devices and cannot generate IDs offline.
**Why it happens:** Phase 2 didn't anticipate cloud sync needing client-generated IDs.
**How to avoid:** Migrate `moments.id` from `INTEGER AUTOINCREMENT` to `TEXT` (UUID). Requires an `ALTER TABLE` migration or table recreation. Do this in Phase 3 migration `0001_sync_reflection.sql` BEFORE writing any sync code. Also update Drizzle schema accordingly.
**Warning signs:** Trying to build the outbox and realizing there's no stable ID to put in `entity_id` until after INSERT returns.

### Pitfall 2: Expo Go / SDK 54 Notification Limitations
**What goes wrong:** Push notifications (remote) stopped working in Expo Go from SDK 53/54. Many guides still show push notification setup with FCM/APNs.
**Why it happens:** SDK 54 removed the expo-notifications native module from Expo Go to slim down the client.
**How to avoid:** Use LOCAL notifications only (DAILY trigger type). Local scheduled notifications still work in Expo Go. Only pursue remote push if the requirement changes to server-initiated notifications. Add expo-notifications config plugin to app.json for production builds.
**Warning signs:** Attempting `getExpoPushTokenAsync()` in Expo Go will throw or return undefined from SDK 54.

### Pitfall 3: Magic Link Deep-Link Pitfalls
**What goes wrong:** Magic links sent to email require the device to open the app via custom URL scheme. Enterprise email scanners (Gmail, Outlook) preemptively scan links — consuming the single-use token before the user clicks. Deep link handling in Expo Router also requires careful setup.
**Why it happens:** Magic links are designed for web apps; mobile has additional complexity.
**How to avoid:** Use Email OTP flow (no `emailRedirectTo` in `signInWithOtp`). User types 6-digit code. Zero deep-link complexity.
**Warning signs:** User reports "link already used" errors, or deep link opens browser instead of app.

### Pitfall 4: Sync Queue Blocking on Bad Payloads
**What goes wrong:** A malformed or permanently-rejected payload (4xx server error) blocks the entire outbox queue, preventing valid mutations from syncing.
**Why it happens:** Naive queue processing is sequential — first item blocks everything.
**How to avoid:** Mark items 'dead' after N attempts (e.g., 10) rather than retrying forever. Process queue items that are past their `next_attempt_at` regardless of order — don't skip the whole queue when one item fails. The `status = 'dead'` state allows the queue to keep draining around the bad item.
**Warning signs:** User notices other changes not syncing even though network is available.

### Pitfall 5: RLS Not Enabled
**What goes wrong:** Without RLS, any user with the anon key can read all users' data via the REST API.
**Why it happens:** RLS is not enabled by default; a January 2025 audit found 170+ exposed apps.
**How to avoid:** Always call `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` AND create explicit policies. The absence of a policy = deny all when RLS is enabled, so also create the policies.
**Warning signs:** You can query another user's data with a fresh anonymous session in the Supabase Dashboard SQL editor.

### Pitfall 6: `setNotificationHandler` Missing = Silent Drops on iOS
**What goes wrong:** Foreground notifications silently don't appear on iOS.
**Why it happens:** iOS requires explicit permission to show notifications when app is in foreground. `setNotificationHandler` provides that permission programmatically.
**How to avoid:** Call `Notifications.setNotificationHandler(...)` at app root before any notification is scheduled.
**Warning signs:** Notification works when app is backgrounded but not when open.

### Pitfall 7: expo-notifications Config Plugin Not in app.json
**What goes wrong:** In SDK 54, the `notification` field in `app.json` is deprecated; notification behavior may be inconsistent in production builds.
**Why it happens:** SDK 54 changelog explicitly deprecated the old `notification` config field in favor of the `expo-notifications` config plugin.
**How to avoid:** Add `["expo-notifications", { ... }]` to `plugins` array in `app.json`. For this project, the config is simple (no custom sound, no custom icon needed initially).

---

## Code Examples

### Supabase client (complete)
```typescript
// Source: https://docs.expo.dev/guides/using-supabase/ (verified 2026-03-29)
// src/services/supabase.ts

import 'expo-sqlite/localStorage/install'; // MUST be first import
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
```

### Email OTP sign-in
```typescript
// Source: Supabase auth docs (verified 2026-03-29)

// Request OTP (no emailRedirectTo = code flow, not magic link)
await supabase.auth.signInWithOtp({ email: userEmail });

// Verify the 6-digit code
const { data, error } = await supabase.auth.verifyOtp({
  email: userEmail,
  token: sixDigitCodeFromUser,
  type: 'email',
});
```

### RLS policies (both tables)
```sql
-- Source: https://supabase.com/docs/guides/database/postgres/row-level-security (verified 2026-03-29)

ALTER TABLE moments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_moments" ON moments
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);
```

### expo-notifications app.json config plugin
```json
// Source: https://docs.expo.dev/versions/latest/sdk/notifications/ (verified 2026-03-29)
{
  "expo": {
    "plugins": [
      ["expo-notifications", {
        "icon": "./assets/images/notification-icon.png",
        "color": "#ffffff"
      }]
    ]
  }
}
```

### Daily notification scheduling
```typescript
// Source: https://docs.expo.dev/versions/latest/sdk/notifications/ (verified 2026-03-29)

await Notifications.scheduleNotificationAsync({
  identifier: 'daily-reflection',
  content: { title: "Time to reflect", body: rotatingPrompt },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: userChosenHour,
    minute: userChosenMinute,
  },
});
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `notification` field in app.json | `expo-notifications` config plugin | SDK 54 | Must use plugin; old field deprecated |
| Push notifications in Expo Go | Requires development build | SDK 53/54 | Use local notifications for Expo Go testing |
| AsyncStorage for Supabase sessions | `expo-sqlite/localStorage/install` polyfill | 2024-2025 | Expo now recommends the SQLite localStorage approach |
| Magic links for mobile auth | Email OTP (code entry) | Ongoing recommendation shift | Avoids deep-link complexity; same API, different params |
| LWW with client timestamp | LWW with server-controlled `updated_at` | Best practice | Server timestamp is authoritative; client clock can be wrong |

**Deprecated/outdated:**
- `app.json > expo > notification`: deprecated in SDK 54 — use expo-notifications plugin
- `@supabase/supabase-js` v1: Supabase has been v2 for years; any v1 guides are stale
- Supabase `service_role` key in mobile apps: never ship this — use `anon` key + RLS only

---

## Open Questions

1. **Integer → UUID migration strategy for `moments.id`**
   - What we know: Current schema uses `INTEGER AUTOINCREMENT`. Cloud sync requires UUID.
   - What's unclear: Can expo-sqlite do `ALTER TABLE moments ADD COLUMN uuid TEXT`? Or do we need to recreate the table? SQLite's ALTER TABLE support is limited.
   - Recommendation: Plan for table recreation via `CREATE TABLE moments_new ... INSERT INTO moments_new SELECT ... DROP TABLE moments ... ALTER TABLE moments_new RENAME TO moments`. Include this as an explicit migration step.

2. **Supabase project setup — free tier limits**
   - What we know: Supabase free tier exists; pauses after 1 week of inactivity.
   - What's unclear: Whether the project already has a Supabase project created or whether setup from scratch is needed.
   - Recommendation: Plan includes Supabase project creation, schema apply via SQL editor or Supabase MCP, and RLS setup as explicit tasks.

3. **Re-engagement nudge (5 days away) — local vs. push**
   - What we know: Local notifications are scheduling-based; you can't schedule "if user hasn't opened in 5 days, send notification" purely locally.
   - What's unclear: REFL-06 re-engagement nudge — is this just a warm-welcome message shown IN-APP when the user opens after 5 days, or a push notification fired while app is closed?
   - Recommendation: Implement as in-app state detection (track last open date in storage; show welcome card on next open if >5 days). Avoids need for push infrastructure. If genuine background push is required, that changes the notification architecture significantly.

4. **Sync status badge persistence**
   - What we know: The sync status (synced/pending/error) lives in Settings only.
   - What's unclear: Should this be React state, Zustand/context store, or SQLite-backed?
   - Recommendation: Keep in React context/Zustand — it's transient UI state derived from the outbox queue size and last sync attempt result, not persisted data.

---

## Sources

### Primary (HIGH confidence)
- `https://docs.expo.dev/versions/latest/sdk/notifications/` — expo-notifications API: DAILY trigger, SchedulableTriggerInputTypes, config plugin options, setNotificationHandler
- `https://docs.expo.dev/guides/using-supabase/` — Official Expo guide for Supabase setup: expo-sqlite/localStorage/install, client init, recommended packages
- `https://supabase.com/docs/guides/database/postgres/row-level-security` — RLS SQL patterns: SELECT/INSERT/UPDATE/DELETE policies using auth.uid()
- `https://expo.dev/changelog/sdk-54` — SDK 54 breaking changes: expo-notifications deprecated function exports removed, config field deprecated, Expo Go push notification removal confirmed
- `https://gist.github.com/Xansiety/5e8d264c5391b7e287705efbca70b80f` — SDK 54 push notification setup; confirmed "push notifications no longer work inside Expo Go" from SDK 54

### Secondary (MEDIUM confidence)
- `https://dev.to/sathish_daggula/react-native-offline-sync-with-sqlite-queue-4975` — Outbox table DDL, atomic dual-write pattern, exponential backoff formula (cross-referenced with general outbox pattern documentation)
- `https://supabase.com/docs/guides/auth/auth-email-passwordless` — Magic link vs OTP code distinction; PKCE requirements for mobile (Supabase official)
- `https://supabase.com/docs/guides/auth/native-mobile-deep-linking` — Deep link setup for magic links; confirms scheme registration needed (Supabase official)
- `https://github.com/orgs/supabase/discussions/41133` — Community confirmation that PKCE is required for magic links in React Native; OTP code approach recommended as simpler alternative

### Tertiary (LOW confidence — noted for awareness)
- Multiple WebSearch results confirming Email OTP recommendation for React Native over magic links (community consensus, not single authoritative source)
- Re-engagement nudge as in-app state detection (inferred from local notification architecture constraints; not from a specific authoritative source)

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified with official Expo and Supabase documentation
- Architecture / outbox pattern: HIGH — verified with official Supabase upsert API + well-documented open-source pattern
- expo-notifications DAILY trigger: HIGH — verified with official Expo SDK docs
- Auth recommendation (Email OTP): MEDIUM — official docs confirm OTP works; recommendation to avoid magic links is community-consensus verified with Supabase GitHub discussions
- Re-engagement nudge as in-app: MEDIUM — architectural inference from local notification constraints; planner should confirm with user

**Research date:** 2026-03-29
**Valid until:** 2026-04-29 (Expo and Supabase are active projects; verify SDK version-specific behavior at plan time)
