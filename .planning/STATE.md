# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-28)

**Core value:** Help the user understand how they operate with ADHD so they can work with their brain, not against it.
**Current focus:** All 4 phases complete — full app delivered

## Current Position

Phase: 4 of 4 (Statistical Insights) — COMPLETE
Plan: 2 of 2 in Phase 4
Status: All phases complete
Last activity: 2026-03-29 — Completed 04-02-PLAN.md (insight widget components and dashboard screen)

Progress: [██████████] 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 13
- Average duration: 4.1 min
- Total execution time: ~53 min

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1 | 2 | ~20min | ~10min |
| 2 | 4 | ~15min | ~4min |
| 3 | 5 | ~24min | ~5min  |
| 4 | 2 | ~6min  | ~3min  |

**Recent Trend:**
- Last 5 plans: 03-05 (3min), 04-01 (3min), 04-02 (3min)
- Trend: Stable at ~3min/plan for Phase 4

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
- Phase 4 Plan 01: date-fns was not installed despite RESEARCH.md stating "already installed" — installed via npm
- Phase 4 Plan 01: useFocusEffect imported from expo-router (not @react-navigation/native) — matches reflect.tsx pattern
- Phase 4 Plan 01: TimeRange type defined in queries/insights.ts, re-exported from useInsights.ts for single import point
- Phase 4 Plan 01: InsightsStats type defined in useInsights.ts with typed row shapes for each query result
- Phase 4 Plan 02: Widget card pattern — all insight widgets accept typed props from useInsights stats, never call hooks or DB directly
- Phase 4 Plan 02: Curious explorer voice pattern established — patterns described as "interesting", "tends to", "seems"; never framed as good/bad
- Phase 4 Plan 02: CorrelationCard uses 4 named time buckets (Morning/Afternoon/Evening/Night) instead of 24-hour chart — more readable on mobile
- Phase 4 Plan 02: Insights screen heading is "Insights" — discovery space framing, not "Analytics" or "Reports"

### Pending Todos

None.

### Blockers/Concerns

None — all 4 phases complete.

## Session Continuity

Last session: 2026-03-29
Stopped at: Completed 04-02-PLAN.md — all phases complete; full app delivered
Resume file: None

---
*Last updated: 2026-03-29*
