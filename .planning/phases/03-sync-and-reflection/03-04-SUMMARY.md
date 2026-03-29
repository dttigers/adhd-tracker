---
phase: 03-sync-and-reflection
plan: 04
subsystem: auth, sync, ui
tags: [supabase, otp, react-native, expo-router, async-storage]

# Dependency graph
requires:
  - phase: 03-02
    provides: SyncProvider, useSync hook, SyncManager, outbox dual-write infrastructure

provides:
  - EmailOtpFlow two-step auth component (email -> 6-digit code -> authenticated)
  - SyncProvider wired into root app layout
  - useMoments syncEnabled threading for outbox dual-write activation
  - Settings Cloud Sync section (unauthenticated + authenticated states)
  - SyncSuggestionCard one-time onboarding nudge after 7 moments
  - Settings tab dot badge after suggestion dismissal

affects: [03-05, phase-04-statistics]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Email OTP via Supabase signInWithOtp (no emailRedirectTo = code flow, not magic link)"
    - "AsyncStorage polling for cross-component flag reads (no native change listeners in RN)"
    - "Sync status expressed as icon-only state (synced/pending/error) — silent, no alerts"

key-files:
  created:
    - src/components/auth/EmailOtpFlow.tsx
    - src/components/sync/SyncSuggestionCard.tsx
  modified:
    - app/_layout.tsx
    - app/(tabs)/settings.tsx
    - app/(tabs)/_layout.tsx
    - app/(tabs)/index.tsx
    - src/hooks/useMoments.ts

key-decisions:
  - "SyncProvider placed inside onboarding/font checks in _layout — db must be ready before SyncProvider mounts"
  - "Settings badge uses 2s AsyncStorage polling — no native change listener available in React Native"
  - "useState(() => ...) used in Settings to load session email on mount without useEffect (avoids flash)"

patterns-established:
  - "Sync UI lives exclusively in Settings — no persistent header icons"
  - "Error communication is silent: icon state changes, tap-to-reveal Alert on error row"
  - "SyncSuggestionCard self-manages its visibility conditions (threshold + dismissed + syncEnabled)"

# Metrics
duration: 9min
completed: 2026-03-29
---

# Phase 3 Plan 4: Sync UI Wiring Summary

**Email OTP auth flow + SyncProvider wiring + Settings sync section + one-time suggestion card after 7 entries**

## Performance

- **Duration:** ~9 min
- **Started:** 2026-03-29T21:47:34Z
- **Completed:** 2026-03-29T21:56:00Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- EmailOtpFlow component handles full two-step sign-in (email entry -> 6-digit code -> authenticated callback)
- SyncProvider now wraps the entire app tree from root layout, making useSync available everywhere
- useMoments threads syncEnabled into all mutation calls so outbox dual-write fires when sync is on
- Settings shows Cloud Sync section with contextual state: unauthenticated (setup prompt) vs authenticated (status + sign out)
- SyncSuggestionCard renders on Capture tab after >= 7 moments, dismisses cleanly to AsyncStorage
- Settings tab shows a subtle 6px accent dot badge after suggestion is dismissed and sync is still off

## Task Commits

Each task was committed atomically:

1. **Task 1: Email OTP auth flow and SyncProvider wiring** - `13d341e` (feat)
2. **Task 2: Settings sync section, suggestion card, and tab badge** - `4d89f1a` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified
- `src/components/auth/EmailOtpFlow.tsx` - Two-step OTP sign-in: email input -> code verification
- `src/components/sync/SyncSuggestionCard.tsx` - One-time nudge card with AsyncStorage dismissal
- `app/_layout.tsx` - Wrapped app in SyncProvider after onboarding/font checks
- `app/(tabs)/settings.tsx` - Added Cloud Sync section between Privacy and About
- `app/(tabs)/_layout.tsx` - Settings tab badge via 2s AsyncStorage polling
- `app/(tabs)/index.tsx` - Renders SyncSuggestionCard with momentCount from useMoments
- `src/hooks/useMoments.ts` - Threads syncEnabled into create/update/delete calls

## Decisions Made
- SyncProvider placed after the onboarding + font loading guard in `_layout.tsx` — ensures db is initialized before SyncProvider's useEffect runs `getDb()`
- Settings tab badge uses a 2-second polling interval for AsyncStorage — React Native has no native change listeners for AsyncStorage; polling is the pragmatic approach
- Session email loaded via inline async IIFE in useState initializer rather than useEffect to avoid an extra render cycle / flash of unauthenticated state

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## Next Phase Readiness
- All sync UI infrastructure is wired end-to-end
- Phase 3 Plan 05 (final polish/insights) can proceed
- Requires a real Supabase project (URL + anon key in .env) for OTP sign-in to function in testing
- AsyncStorage `@react-native-async-storage/async-storage` must be installed (was already present from Phase 2)

---
*Phase: 03-sync-and-reflection*
*Completed: 2026-03-29*
