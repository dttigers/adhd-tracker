---
phase: 02-capture-and-privacy
plan: 01
subsystem: database
tags: [sqlite, sqlcipher, drizzle-orm, fts5, expo-secure-store, expo-local-authentication, expo-haptics, migrations, react-native]

# Dependency graph
requires:
  - phase: 01-product-foundation
    provides: Project scaffold, NativeWind, Expo Router, tab navigation, TypeScript config
provides:
  - Encrypted SQLite database client (SQLCipher via expo-sqlite plugin)
  - Drizzle ORM schema for moments table (id, text, mood, tags, createdAt, updatedAt)
  - FTS5 virtual table (moments_fts) with INSERT/UPDATE/DELETE sync triggers
  - Raw SQL migration (0000_init.sql) bundled via babel-plugin-inline-import
  - CRUD query functions — createMoment, getMoments, getMomentById, updateMoment, deleteMoment, searchMoments
  - Tag serialisation helpers (getTagsForMoment, serializeTags)
  - 24 predefined tags across 4 categories (location, activity, people, energy)
  - useMoments React hook wrapping all data operations with React state
  - All Phase 2 dependencies installed (drizzle-orm, expo-local-authentication, expo-secure-store, expo-haptics, @expo/react-native-action-sheet)
affects:
  - 02-02 (capture form reads/writes via useMoments)
  - 02-03 (timeline reads moments, uses FTS5 search)
  - 02-04 (privacy lock uses expo-local-authentication + expo-secure-store already installed)
  - 03-sync (will need to extend schema and migration strategy)
  - 04-insights (queries against moments table)

# Tech tracking
tech-stack:
  added:
    - drizzle-orm@0.45.2 (Expo SQLite adapter, type-safe ORM)
    - drizzle-kit@0.31.10 (migration generation CLI)
    - expo-local-authentication@17.0.8 (Face ID / biometric auth)
    - expo-secure-store@15.0.8 (OS keychain for encryption key + PIN)
    - expo-haptics@15.0.8 (haptic feedback on save)
    - "@expo/react-native-action-sheet"@4.1.1 (long-press context menu)
    - babel-plugin-inline-import@3.0.0 (import .sql files in Metro)
  patterns:
    - SQLCipher init pattern: PRAGMA key must be first statement after openDatabaseSync
    - Encryption key singleton: getOrCreateDbKey() reads/writes to expo-secure-store, called once via initDb()
    - DB singleton: getDb() caches initDb() promise, shared across the app
    - FTS5 outside Drizzle schema: virtual table and triggers defined in raw SQL migration only
    - Migration journal format: manually constructed journal object matching drizzle-orm/expo-sqlite useMigrations shape
    - Dependency injection: all query functions accept db as first parameter (not global import)

key-files:
  created:
    - src/db/client.ts
    - src/db/schema.ts
    - src/db/migrations.ts
    - src/db/migrations/0000_init.sql
    - src/db/queries/moments.ts
    - src/db/queries/tags.ts
    - src/constants/tags.ts
    - src/hooks/useMoments.ts
    - drizzle.config.ts
  modified:
    - app.json (expo-sqlite SQLCipher+FTS5 plugin, expo-local-authentication Face ID plugin)
    - babel.config.js (babel-plugin-inline-import for .sql files)
    - package.json (5 new runtime deps, 2 new dev deps)

key-decisions:
  - "SQLiteOpenOptions flag is enableChangeListener (singular), not enableChangeListeners — fixed via TS error"
  - "DbInstance type is ExpoSQLiteDatabase<schema> & { $client: SQLiteDatabase } — $client only on drizzle() return, not base class"
  - "Migration journal format manually constructed (no npx drizzle-kit generate needed for hand-written SQL migrations)"
  - "FTS5 search uses db.$client.getAllAsync for raw SQL — Drizzle does not model virtual tables"

patterns-established:
  - "PRAGMA key pattern: set as first execAsync after openDatabaseSync, before any Drizzle call"
  - "Singleton DB: getDb() promise cached at module level, safe to call from any hook"
  - "Tag storage: JSON-stringified string[] in moments.tags column, parsed via getTagsForMoment()"

# Metrics
duration: 5min
completed: 2026-03-29
---

# Phase 2 Plan 01: Local Data Layer Summary

**Encrypted SQLite with SQLCipher, Drizzle ORM schema, FTS5 full-text search with sync triggers, and CRUD query layer — complete data foundation for Phase 2 capture and privacy features**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-29T06:12:30Z
- **Completed:** 2026-03-29T06:17:26Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments

- Installed all Phase 2 native dependencies (expo-local-authentication, expo-secure-store, expo-haptics, drizzle-orm, action-sheet) with correct SDK 54 pinned versions
- Built complete encrypted SQLite data layer: SQLCipher key via expo-secure-store, PRAGMA key as first statement, Drizzle ORM schema, raw SQL migration with FTS5 virtual table and three sync triggers
- Delivered all query functions (CRUD + FTS5 search), tag constants (24 tags / 4 categories), tag helpers, and useMoments React hook — all TypeScript compiles without errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Install dependencies and configure dev build plugins** - `a70db1e` (chore)
2. **Task 2: Create database client, schema, migrations, queries, and tag constants** - `125510c` (feat)

**Plan metadata:** (created below)

## Files Created/Modified

- `src/db/client.ts` — Database init with SQLCipher encryption, getOrCreateDbKey, singleton getDb()
- `src/db/schema.ts` — Drizzle ORM moments table definition, InsertMoment/SelectMoment types
- `src/db/migrations/0000_init.sql` — CREATE TABLE moments, FTS5 virtual table, 3 sync triggers
- `src/db/migrations.ts` — Bundle SQL migration in drizzle-orm/expo-sqlite journal format
- `src/db/queries/moments.ts` — createMoment, getMoments, getMomentById, updateMoment, deleteMoment, searchMoments (FTS5)
- `src/db/queries/tags.ts` — getTagsForMoment (JSON parse), serializeTags helpers
- `src/constants/tags.ts` — 24 predefined tags: location (6), activity (7), people (6), energy (5)
- `src/hooks/useMoments.ts` — React hook: moments state, loading, error, all CRUD + search + refresh
- `drizzle.config.ts` — Drizzle Kit config pointing to src/db/schema.ts
- `app.json` — expo-sqlite with enableFTS+useSQLCipher, expo-local-authentication with Face ID permission
- `babel.config.js` — babel-plugin-inline-import for .sql file imports

## Decisions Made

- **enableChangeListener vs enableChangeListeners:** expo-sqlite's SQLiteOpenOptions uses the singular form (`enableChangeListener`). TypeScript caught this — fixed immediately.
- **DbInstance type:** `drizzle()` returns `ExpoSQLiteDatabase<schema> & { $client: SQLiteDatabase }` — the `$client` property is only on the intersection type, not the base class. Exported `DbInstance` from client.ts so query functions can import and use it correctly.
- **Migration journal format:** drizzle-orm/expo-sqlite's `useMigrations` expects a specific `{ journal: { entries: [...] }, migrations: Record<string, string> }` shape. No need to run `npx drizzle-kit generate` for a single hand-written migration — the journal was constructed manually.
- **FTS5 search raw SQL:** Drizzle does not model FTS5 virtual tables; `db.$client.getAllAsync` used for the FTS5 MATCH query with prefix matching (trailing `*`).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed incorrect SQLiteOpenOptions property name**
- **Found during:** Task 2 (TypeScript compilation)
- **Issue:** Plan specified `{ enableChangeListeners: true }` (plural) but the expo-sqlite type is `enableChangeListener` (singular)
- **Fix:** Corrected to `{ enableChangeListener: true }` in src/db/client.ts
- **Files modified:** src/db/client.ts
- **Verification:** `npx tsc --noEmit` passes
- **Committed in:** `125510c` (Task 2 commit)

**2. [Rule 1 - Bug] Fixed DbInstance type missing $client property**
- **Found during:** Task 2 (TypeScript compilation)
- **Issue:** `ExpoSQLiteDatabase<schema>` base class does not include `$client`; it is only on the return type of `drizzle()`. Using the base class caused TS2339 error in searchMoments.
- **Fix:** Changed `DbInstance` to `ExpoSQLiteDatabase<typeof schema> & { $client: SQLiteDatabase }` and exported it from client.ts
- **Files modified:** src/db/client.ts, src/db/queries/moments.ts
- **Verification:** `npx tsc --noEmit` passes
- **Committed in:** `125510c` (Task 2 commit)

---

**Total deviations:** 2 auto-fixed (both Rule 1 — bugs caught by TypeScript)
**Impact on plan:** Both fixes were required for correctness and caught immediately by `tsc --noEmit`. No scope creep.

## Issues Encountered

- expo-sqlite plugin was automatically added as `"expo-secure-store"` by `npx expo install` before the manual app.json edit. Handled cleanly by reading app.json again before editing.

## User Setup Required

None - no external service configuration required. All data is stored locally on-device.

**Note:** SQLCipher encryption and FTS5 full-text search ONLY work in a development build (expo run:ios / expo run:android or EAS dev build). They are silently ignored in Expo Go. Plans 02-04 that require testing the database should use a dev build.

## Next Phase Readiness

- Data layer complete — capture form (02-02), timeline (02-03), and privacy lock (02-04) can all build on this foundation
- All Phase 2 npm dependencies are installed; no further installs needed for plans 02-03 or 02-04
- `getDb()` singleton is importable from any component or hook
- useMoments hook is ready for use in the capture form and timeline immediately

---
*Phase: 02-capture-and-privacy*
*Completed: 2026-03-29*
