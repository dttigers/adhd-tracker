---
phase: 03-sync-and-reflection
plan: 01
subsystem: database
tags: [supabase, sqlite, drizzle, uuid, fts5, expo-notifications, sync-queue]

# Dependency graph
requires:
  - phase: 02-capture-and-privacy
    provides: moments table with INTEGER id, FTS5 content-synced setup, initDb pattern

provides:
  - moments table migrated to TEXT UUID primary key (backward-compatible with CAST)
  - sync_queue table for outbox sync pattern
  - reflections table for daily reflection entries
  - Supabase client singleton with expo-sqlite localStorage session persistence
  - expo-notifications plugin in app.json

affects:
  - 03-02 (sync engine — depends on sync_queue and Supabase client)
  - 03-03 (reflection UI — depends on reflections table)
  - 03-04 (auth — depends on Supabase client)
  - 03-05 (notifications — depends on expo-notifications plugin)

# Tech tracking
tech-stack:
  added:
    - "@supabase/supabase-js ^2.100.1"
    - "@react-native-community/netinfo 11.4.1"
    - "expo-notifications ~0.32.16"
    - "react-native-url-polyfill ^3.0.0"
  patterns:
    - "UUID generation: crypto.randomUUID() with 'xxxxxxxx-xxxx-4xxx' fallback"
    - "Standalone FTS5: no content= rowid sync; manual INSERT/DELETE in CRUD queries"
    - "Supabase session persistence: expo-sqlite/localStorage/install patched global"
    - "UUID migration: PRAGMA table_info detects INTEGER id, migrates via moments_new"

key-files:
  created:
    - src/services/supabase.ts
  modified:
    - src/db/schema.ts
    - src/db/client.ts
    - src/db/queries/moments.ts
    - src/hooks/useMoments.ts
    - src/components/timeline/Timeline.tsx
    - app.json
    - package.json

key-decisions:
  - "FTS5 switched from content-synced (rowid=INTEGER) to standalone (id=TEXT) — TEXT UUID incompatible with FTS5 content_rowid"
  - "UUID migration uses CAST(id AS TEXT) preserving existing numeric data as string IDs"
  - "Supabase client NOT imported at app startup — deferred to sync engine (Plan 02) and auth (Plan 04)"
  - "expo-sqlite/localStorage/install must be first import in supabase.ts to patch global localStorage before createClient"

patterns-established:
  - "UUID generation: crypto.randomUUID() with Math.random fallback for Hermes compatibility"
  - "FTS5 manual sync: createMoment/updateMoment/deleteMoment each sync moments_fts explicitly"
  - "Migration detection: PRAGMA table_info(moments) checks id column type before migrating"

# Metrics
duration: 3min
completed: 2026-03-29
---

# Phase 3 Plan 01: Foundation for Sync and Reflection Summary

**Supabase client + UUID migration for moments + sync_queue outbox + reflections table using expo-sqlite localStorage and standalone FTS5**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-29T21:33:04Z
- **Completed:** 2026-03-29T21:36:15Z
- **Tasks:** 3
- **Files modified:** 7 (+ 1 created)

## Accomplishments

- moments.id migrated from INTEGER autoincrement to TEXT UUID with backward-compatible CAST migration
- sync_queue and reflections tables created with correct indexes for Phase 3 sync engine
- Supabase client singleton created with expo-sqlite localStorage session persistence and correct import order
- All four Phase 3 npm packages installed; expo-notifications plugin added to app.json

## Task Commits

Each task was committed atomically:

1. **Task 1: Install dependencies and configure app.json** - `de46dfa` (chore)
2. **Task 2: Migrate moments to UUID + add sync_queue and reflections tables** - `98909d5` (feat)
3. **Task 3: Create Supabase client singleton** - `901de35` (feat)

**Plan metadata:** (docs commit following)

## Files Created/Modified

- `src/db/schema.ts` - moments id changed to text('id'), syncQueue and reflections tables added with exported types
- `src/db/client.ts` - UUID migration logic, sync_queue/reflections CREATE, standalone FTS5 setup, repopulation
- `src/db/queries/moments.ts` - UUID generation, string id signatures, standalone FTS5 manual sync, join on id not rowid
- `src/hooks/useMoments.ts` - updateMoment/deleteMoment id type changed from number to string
- `src/components/timeline/Timeline.tsx` - expandedId state changed from number|null to string|null
- `src/services/supabase.ts` - NEW: Supabase client singleton with localStorage patch
- `app.json` - expo-notifications plugin added
- `package.json` - four new packages added

## Decisions Made

- **FTS5 standalone pattern:** The original FTS5 used `content='moments', content_rowid='id'` which requires integer rowid. TEXT UUIDs are incompatible with this approach. Switched to standalone FTS5 (`fts5(text, id)`) with manual sync in CRUD operations.
- **Migration via CAST:** Existing numeric IDs are preserved as their string representation (e.g., `1` becomes `"1"`). This is safe because these are local-only device IDs prior to sync.
- **Supabase client deferred:** Not imported at app startup to avoid initializing with placeholder env vars. Sync engine and auth flows will import it on demand.
- **Import order constraint:** `expo-sqlite/localStorage/install` must be the first import in `supabase.ts` to patch the global `localStorage` before `createClient` is called.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all tasks completed without blockers.

## User Setup Required

Supabase requires manual configuration before sync features will work:

1. Create a Supabase project at https://supabase.com/dashboard
2. Enable Email OTP authentication: Dashboard -> Authentication -> Providers -> Email -> Enable Email OTP
3. Add environment variables to `.env`:
   - `EXPO_PUBLIC_SUPABASE_URL` — from Project Settings -> API -> Project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` — from Project Settings -> API -> anon/public key

The app will work in offline-only mode with placeholder env vars until Supabase is configured.

## Next Phase Readiness

- sync_queue outbox table ready for Plan 02 sync engine
- reflections table ready for Plan 03 reflection UI
- Supabase client ready for import by Plan 02 and Plan 04
- expo-notifications plugin configured, ready for Plan 05

No blockers for subsequent plans.

---
*Phase: 03-sync-and-reflection*
*Completed: 2026-03-29*
