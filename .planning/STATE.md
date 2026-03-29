# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-28)

**Core value:** Help the user understand how they operate with ADHD so they can work with their brain, not against it.
**Current focus:** Phase 3 in progress

## Current Position

Phase: 3 of 4 (Sync and Reflection) — Complete
Plan: 5 of 5 in Phase 3
Status: Phase complete
Last activity: 2026-03-29 — Completed 03-05-PLAN.md (notifications, WelcomeBackCard, Settings reminders)

Progress: [█████████░] 90%

## Performance Metrics

**Velocity:**
- Total plans completed: 9
- Average duration: 4.3 min
- Total execution time: ~39 min

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1 | 2 | ~20min | ~10min |
| 2 | 4 | ~15min | ~4min |
| 3 | 5 | ~24min | ~5min |

**Recent Trend:**
- Last 5 plans: 03-01 (3min), 03-02 (5min), 03-03 (4min), 03-04 (9min), 03-05 (3min)
- Trend: Stable at ~3-9min/plan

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
- Phase 2 Plan 01: FTS5 search uses db.$client.getAllAsync for raw SQL — Drizzle does not model virtual tables
- Phase 2: Direct SQL schema creation instead of drizzle migrate() — babel-plugin-inline-import unreliable for bundling .sql files
- Phase 2: SQLCipher PRAGMA key wrapped in try-catch for Expo Go compatibility; FTS5 has LIKE fallback
- Phase 2: Tags stored as JSON string in SQLite; caller serializes string[] with JSON.stringify
- Phase 2: LockOverlay rendered in _layout.tsx with zIndex 9999; enableLock uses authenticateAsync with device passcode fallback
- Phase 2: Reflect tab uses useFocusEffect to refresh moments on tab switch
- Roadmap: Phase 3 (Sync) flagged for research pass before implementation — conflict resolution approach undecided
- Roadmap: Statistical layer (Phase 4) deferred until after sync and reflection are live; needs real data corpus
- Phase 3 Plan 01: FTS5 switched from content-synced (rowid=INTEGER) to standalone — TEXT UUID incompatible with content_rowid
- Phase 3 Plan 01: Supabase client NOT imported at app startup — deferred to sync engine (Plan 02) and auth (Plan 04)
- Phase 3 Plan 01: expo-sqlite/localStorage/install must be first import in supabase.ts to patch global localStorage
- Phase 3 Plan 02: Outbox enqueue is conditional on syncEnabled param (default false) — outbox stays empty until user opts into sync
- Phase 3 Plan 02: useSync.tsx (not .ts) — SyncProvider returns JSX, requires .tsx extension for TypeScript
- Phase 3 Plan 02: SyncProvider NOT wired into app layout — deferred to Plan 04 when auth context is available
- Phase 3 Plan 02: FTS5 sync is outside the atomic transaction (best-effort); only domain + outbox are transactional
- Phase 3 Plan 03: Date-seeded prompt selection — OPEN_PROMPTS and CHOICE_QUESTIONS indexed by date string charCode sum % length so same prompt appears all day
- Phase 3 Plan 03: skip() is a named no-op in useReflection — the modal caller handles closing; no penalty or side effects on skip
- Phase 3 Plan 03: TodayDrawer starts collapsed — context is opt-in per ADHD UX principle (don't overwhelm on open)
- Phase 3 Plan 04: SyncProvider placed after onboarding/font loading guard in _layout.tsx — db must be ready before SyncProvider mounts
- Phase 3 Plan 04: Settings tab badge uses 2s AsyncStorage polling — no native change listener in React Native
- Phase 3 Plan 04: Email OTP uses signInWithOtp with no emailRedirectTo — triggers code flow (not magic link)
- Phase 3 Plan 05: Notification prompt rotation via rescheduleForRotation on app open — DAILY trigger repeats same body, must reschedule to change prompt
- Phase 3 Plan 05: WelcomeBackCard dismissed state in React state only (not persisted) — one appearance per return session is the intended behavior
- Phase 3 Plan 05: last_open_date written on every app open in _layout useEffect

### Pending Todos

None.

### Blockers/Concerns

- Phase 3: Sync implementation approach undecided — Supabase Realtime vs. custom write queue vs. WatermelonDB sync; research pass required before planning
- Phase 4: Victory Native chart library needs New Architecture compatibility verification before implementation

## Session Continuity

Last session: 2026-03-29
Stopped at: Completed 03-05-PLAN.md — Phase 3 complete (notifications, WelcomeBackCard, Settings reminders)
Resume file: None

---
*Last updated: 2026-03-29*
