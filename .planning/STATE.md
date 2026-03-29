# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-28)

**Core value:** Help the user understand how they operate with ADHD so they can work with their brain, not against it.
**Current focus:** Phase 2 in progress — data layer + privacy lock complete; capture form (02-02) and timeline (02-03) executing

## Current Position

Phase: 2 of 4 (Capture and Privacy) — In progress
Plan: 02-03 timeline at checkpoint (human verify) — 2 of 3 tasks complete
Status: Paused at checkpoint:human-verify — awaiting dev build verification
Last activity: 2026-03-29 — Completed tasks 1-2 of 02-03-PLAN.md; checkpoint pending

Progress: [█████░░░░░] 50%

## Performance Metrics

**Velocity:**
- Total plans completed: 3
- Average duration: 8 min
- Total execution time: ~25 min

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1 | 2 | ~20min | ~10min |
| 2 | 1 | ~5min | ~5min |

**Recent Trend:**
- Last 5 plans: 01-01 (8min), 01-02 (12min), 02-01 (5min)
- Trend: Improving

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Phase 1: Anti-shame UX rules established — no shame mechanics permitted in any subsequent phase (src/rules/anti-shame.md)
- Phase 1: SDK 54 (not 55) — Expo Go App Store only supports SDK 54; SDK 55 requires TestFlight
- Phase 1: Onboarding as inline component, not Expo Router route — avoids state sync issues with useOnboarding hook
- Phase 1: NativeWind v4.2.3 confirmed working with SDK 54
- Phase 1: Typography: Nunito (body/UI) + DM Sans (headings)
- Phase 1: Earth-tone dark palette: surface (#1A1612/#2A2219/#362D20), accent (#C8956C/#A07850/#E8C9A0), text (#F5EDD8/#B8A898/#7A6A5A)
- Phase 2 Plan 01: DbInstance type is ExpoSQLiteDatabase<schema> & { $client: SQLiteDatabase } — exported from src/db/client.ts for use by query functions
- Phase 2 Plan 01: Migration journal format constructed manually; no drizzle-kit generate needed for hand-written SQL
- Phase 2 Plan 01: FTS5 search uses db.$client.getAllAsync for raw SQL — Drizzle does not model virtual tables
- Phase 2 Plan 01: SQLCipher + FTS5 require dev build (expo run:ios) — silently ignored in Expo Go
- Phase 2 Plan 04: LockOverlay rendered in _layout.tsx using View wrapper + StyleSheet.absoluteFillObject + zIndex 9999 — covers tab bar and all navigators
- Phase 2 Plan 04: Disabling lock requires authenticate() before disableLock() — prevents bypass without biometric/PIN
- Phase 2 Plan 04: AppState callback uses lockEnabledRef/timeoutSecondsRef to avoid stale closures
- Phase 2 Plan 02: Tags stored as JSON string in SQLite; caller serializes string[] with JSON.stringify at capture time
- Phase 2 Plan 02: No @expo/vector-icons installed — chevron rendered via unicode character rather than adding dependency
- Phase 2 Plan 02: AddDetailsSection pre-measures content height off-screen before first expand to avoid zero-height snap
- Phase 2 Plan 03: FlashList 2.0.2 has no estimatedItemSize prop — removed without replacement; list renders correctly
- Phase 2 Plan 03: ActionSheetProvider scoped to Reflect screen rather than root layout
- Phase 2 Plan 03: Inline edit form on Reflect tab rather than modal — keeps user in context
- Phase 2 Plan 03: DaySectionHeader uses local date arithmetic (no date-fns) — keeps bundle lean
- Roadmap: Phase 3 (Sync) flagged for research pass before implementation — conflict resolution approach undecided
- Roadmap: Statistical layer (Phase 4) deferred until after sync and reflection are live; needs real data corpus

### Pending Todos

None.

### Blockers/Concerns

- Phase 2: SQLCipher, FTS5, and biometric lock only work in dev build, not Expo Go — testing requires expo run:ios
- Phase 3: Sync implementation approach undecided — Supabase Realtime vs. custom write queue vs. WatermelonDB sync; research pass required before planning
- Phase 4: Victory Native chart library needs New Architecture compatibility verification before implementation

## Session Continuity

Last session: 2026-03-29
Stopped at: 02-03-PLAN.md tasks 1-2 complete; paused at checkpoint:human-verify (Task 3)
Resume file: None

---
*Last updated: 2026-03-29*
