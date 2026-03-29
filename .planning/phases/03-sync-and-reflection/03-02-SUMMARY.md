---
phase: 03-sync-and-reflection
plan: 02
subsystem: sync
tags: [supabase, sqlite, netinfo, expo-haptics, outbox, sync-queue, react-context, offline-first]

# Dependency graph
requires:
  - phase: 03-01
    provides: sync_queue table, Supabase client singleton, DbInstance type with $client

provides:
  - Outbox enqueue helpers (enqueueSync, getPendingItems, markDone, markRetry, getPendingCount, hasDeadItems)
  - Atomic dual-write for createMoment/updateMoment/deleteMoment via withExclusiveTransactionAsync
  - SyncManager class with NetInfo-triggered flush, 60s periodic sync, exponential backoff, dead-letter at 10 attempts
  - Haptic success feedback when sync queue drains from pending to zero
  - SyncProvider and useSync hook exposing status (synced/pending/error/disabled), enable/disable actions

affects:
  - 03-04 (auth — SyncProvider wired into app layout after auth is implemented)
  - 03-03 (reflection UI — same sync pattern applies to reflections mutations)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Atomic dual-write: withExclusiveTransactionAsync wraps both domain insert and outbox enqueue"
    - "Conditional outbox: syncEnabled=false (default) keeps outbox empty until user opts in"
    - "Idempotent enqueue: INSERT OR IGNORE keyed on idempotency_key prevents duplicate queue entries"
    - "Exponential backoff: 2^attempts seconds, capped at 15 minutes, dead-letter after 10 attempts"
    - "NetInfo-driven flush: addEventListener triggers flush on isConnected && isInternetReachable transition"
    - "SyncManager singleton: getSyncManager factory pattern for shared instance"
    - "React sync context: 5-second polling of getStatus drives status state in SyncProvider"

key-files:
  created:
    - src/services/sync/outbox.ts
    - src/services/sync/SyncManager.ts
    - src/hooks/useSync.tsx
  modified:
    - src/db/queries/moments.ts

key-decisions:
  - "Outbox enqueue is conditional on syncEnabled param (default false) — outbox stays empty until user explicitly opts into sync"
  - "useSync.ts renamed to useSync.tsx — file contains JSX (SyncProvider returns JSX.Element), TypeScript requires .tsx extension"
  - "FTS5 sync remains outside the transaction (best-effort) — only domain table + outbox are in the atomic transaction"
  - "SyncProvider not wired into app layout yet — deferred to Plan 04 when auth context is available"

patterns-established:
  - "Offline-first mutations: all writes succeed locally regardless of connectivity; outbox accumulates for later sync"
  - "Dead-letter queue: items failing 10+ times get status='dead', visible via hasDeadItems(), shown in Settings UI"
  - "Sync status derivation: error > pending > synced, 'disabled' when sync not enabled or user not authenticated"

# Metrics
duration: 5min
completed: 2026-03-29
---

# Phase 3 Plan 02: Offline-First Sync Engine Summary

**Atomic outbox dual-write for all moment mutations, SyncManager with NetInfo-triggered flush and exponential backoff, and React SyncProvider context exposing sync status for Settings UI**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-29T21:39:26Z
- **Completed:** 2026-03-29T21:44:00Z
- **Tasks:** 2
- **Files modified:** 1 (+ 3 created)

## Accomplishments

- Outbox helpers provide idempotent enqueue, exponential backoff retry (capped at 15 min), and dead-letter classification after 10 failed attempts
- Moment CRUD mutations atomically dual-write to domain table and sync_queue in a single `withExclusiveTransactionAsync` transaction
- SyncManager listens for NetInfo reconnect events and runs a 60-second periodic flush; skips if no active Supabase session
- Haptic success notification fires when the pending queue drains to zero after a flush
- `useSync` hook and `SyncProvider` export sync status (synced/pending/error/disabled) and enable/disable controls ready for Settings UI in Plan 04

## Task Commits

Each task was committed atomically:

1. **Task 1: Outbox enqueue helpers and atomic dual-write mutations** - `1410173` (feat)
2. **Task 2: SyncManager service and useSync React context** - `812db7f` (feat)

**Plan metadata:** (docs commit following)

## Files Created/Modified

- `src/services/sync/outbox.ts` - NEW: generateUUID, enqueueSync, getPendingItems, markDone, markRetry, getPendingCount, hasDeadItems
- `src/services/sync/SyncManager.ts` - NEW: SyncManager class, getSyncManager singleton factory, clearSyncManager
- `src/hooks/useSync.tsx` - NEW: SyncProvider component, useSync hook, SyncStatus type, SyncContextValue type
- `src/db/queries/moments.ts` - createMoment/updateMoment/deleteMoment wrapped in withExclusiveTransactionAsync with conditional enqueueSync

## Decisions Made

- **Conditional outbox via syncEnabled param:** Callers (useMoments hook) pass `syncEnabled` based on the user's stored preference. Default is `false` so the outbox stays empty for users who never opt into sync, keeping the happy path unaffected.
- **useSync.tsx extension required:** The SyncProvider component returns JSX, which TypeScript only allows in `.tsx` files. Renamed from `.ts` to `.tsx` during compilation check.
- **FTS5 sync outside transaction:** FTS5 virtual table writes are best-effort (catch-ignored). Only the domain table insert and outbox enqueue need to be atomic — FTS5 failure should not roll back a user's capture.
- **SyncProvider deferred from app layout:** Wiring SyncProvider into `_layout.tsx` requires the auth context from Plan 04. Exporting the provider and hook now so Plan 04 can drop it in without revisiting this file.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Renamed useSync.ts to useSync.tsx for JSX**
- **Found during:** Task 2 (useSync hook creation) — TypeScript compile check
- **Issue:** SyncProvider returns `<SyncContext.Provider>` JSX; TypeScript errors TS1005/TS1109/TS1161 in `.ts` file
- **Fix:** Renamed file to `useSync.tsx` so TypeScript processes it as JSX
- **Files modified:** src/hooks/useSync.tsx (was useSync.ts)
- **Verification:** `npx tsc --noEmit` clean after rename
- **Committed in:** 812db7f (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Trivial rename required for TypeScript JSX support. No scope change.

## Issues Encountered

None beyond the file extension fix above.

## User Setup Required

None — sync engine is feature-gated behind `syncEnabled` preference. Supabase configuration requirements documented in 03-01-SUMMARY.md.

## Next Phase Readiness

- Outbox is ready for Plan 03 reflection CRUD (same enqueueSync pattern applies)
- SyncProvider and useSync hook ready for Plan 04 (wire into app layout after auth)
- Settings UI in Plan 04 can call `enableSync()` / `disableSync()` and read `status` from `useSync()`
- Dead-letter items (`hasErrors: true`) surface in Settings UI for user-visible error state

No blockers for subsequent plans.

---
*Phase: 03-sync-and-reflection*
*Completed: 2026-03-29*
