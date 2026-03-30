# Roadmap: ADHD Tracker

## Overview

v1.0 Core Self-Discovery Loop delivers a working mobile app that lets the user log ADHD moments in the moment, reflect daily, and see statistical patterns emerge — without any AI dependency. Four phases build in strict dependency order: product foundation and design rules first, then local capture and privacy, then sync and daily reflection, then the statistical insight layer that makes patterns visible.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3, 4): Planned v1.0 milestone work
- Decimal phases (e.g., 2.1): Urgent insertions added during execution

- [x] **Phase 1: Product Foundation** - Establish anti-shame design rules, ADHD prompt categories, design system, and app navigation shell
- [x] **Phase 2: Capture and Privacy** - Build the offline-first moment logging loop, timeline, search, and privacy lock
- [x] **Phase 3: Sync and Reflection** - Add cloud sync engine, daily reflection prompts, and gentle re-engagement
- [x] **Phase 4: Statistical Insights** - Surface mood trends, tag analysis, and correlation views from local data

## Phase Details

### Phase 1: Product Foundation

**Goal**: The app has an established design identity, ADHD-specific content vocabulary, and navigation shell so that every subsequent phase builds on a coherent, anti-shame foundation.

**Depends on**: Nothing (first phase)

**Requirements**: FOUND-01, FOUND-02, FOUND-03, FOUND-04

**Research flag**: Standard patterns — no deeper research needed; user model is well-defined from pitfalls research

**Key technical components**: NativeWind 4.1 design system, Expo Router tab navigation shell, anti-shame UX rule document

**Success Criteria** (what must be TRUE when this phase completes):
1. Opening the app shows a working tab navigation shell with four named tabs (Capture, Reflect, Insights, Settings) — no broken routes or placeholder crashes
2. No streak counters, empty calendar grids, "you missed" copy, or absence-framing language exist anywhere in the app or codebase
3. The six ADHD-specific prompt categories (executive function, emotional regulation, hyperfocus, RSD, sensory, time blindness) are defined and available for use in subsequent phases
4. A shared design system (color palette, typography, spacing, component primitives) is applied consistently across all four tab screens

**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Scaffold Expo project, configure NativeWind design system, create anti-shame rules and ADHD categories
- [x] 01-02-PLAN.md — Build tab navigation shell, UI primitives, warm empty states, and onboarding flow

---

### Phase 2: Capture and Privacy

**Goal**: Users can log an ADHD moment from their phone in under 15 seconds, browse and search their history, and trust that their data is encrypted and access-protected from day one.

**Depends on**: Phase 1

**Requirements**: CAPT-01, CAPT-02, CAPT-03, CAPT-04, CAPT-05, CAPT-06, CAPT-07, CAPT-08, CAPT-09, PRIV-01, PRIV-02, PRIV-03, PRIV-04

**Research flag**: Standard patterns — Expo + Drizzle + expo-sqlite is well-documented with official guides; no deeper research needed

**Key technical components**: expo-sqlite + Drizzle ORM schema with migrations, FTS5 full-text search index, FlashList virtualized list, expo-local-authentication (biometric), expo-secure-store, react-native-reanimated, expo-haptics

**Success Criteria** (what must be TRUE when this phase completes):
1. User can open the Capture tab and submit a moment log — text only — and feel haptic feedback confirm the save, with the full flow completing in under 15 seconds
2. User can add an emoji mood and context tags (location, activity, people, energy level) to a log entry — all fields remain optional and skip without friction
3. User sees all past entries in a scrollable, virtualized timeline and can find any past entry by typing a phrase into search
4. User can edit or delete any past entry they created
5. User can enable PIN or biometric lock so the app requires authentication on launch, and all journal data is stored in an encrypted local SQLite database with API secrets in secure storage

**Plans**: 4 plans

Plans:
- [x] 02-01-PLAN.md — Local data layer: encrypted SQLite with SQLCipher, Drizzle ORM schema, FTS5 search index, CRUD queries, tag constants
- [x] 02-02-PLAN.md — Capture form: card-style text input, expandable mood picker and tag chips, haptic save confirmation
- [x] 02-03-PLAN.md — Timeline on Reflect tab: FlashList with day grouping, FTS5 search, expand/edit/delete entries
- [x] 02-04-PLAN.md — Privacy lock: biometric and PIN authentication, lock overlay, Settings toggle, background timeout

---

### Phase 3: Sync and Reflection

**Goal**: Users can trust their data survives device loss via opt-in cloud sync, and they receive a gentle daily reflection prompt that builds the data corpus patterns depend on — with zero guilt, zero streak mechanics.

**Depends on**: Phase 2

**Requirements**: SYNC-01, SYNC-02, SYNC-03, SYNC-04, SYNC-05, SYNC-06, REFL-01, REFL-02, REFL-03, REFL-04, REFL-05, REFL-06

**Research flag**: Needs research — sync conflict resolution patterns and Supabase integration specifics warrant a dedicated research pass before implementation; multiple viable approaches with different trade-offs

**Key technical components**: Persistent write queue (survives app restarts), exponential backoff retry, last-write-wins conflict resolution, Supabase or Postgres cloud backend, expo-notifications (opt-in, user-scheduled), wizard-style reflection modal

**Success Criteria** (what must be TRUE when this phase completes):
1. User can enable cloud sync in Settings and see a sync status indicator that accurately reflects synced / pending / error state — the app continues to function normally with no network access
2. If the app is force-quit mid-sync, entries in the write queue are not lost and sync completes automatically on next launch
3. User can set a daily reflection time in Settings and receive a push notification at that time — notifications are off by default and never appear without explicit user opt-in
4. User can open the reflection prompt and complete a 3-5 question ADHD-specific wizard that shows today's logged entries as context, then save the reflection offline-first
5. User can skip a reflection without any penalty, guilt message, or failure language — and if they have not opened the app in several days, the re-engagement nudge uses warm, non-judgmental language with no streak or absence framing

**Plans**: 5 plans

Plans:
- [x] 03-01-PLAN.md — Foundation: install deps, UUID migration, sync_queue + reflections tables, Supabase client
- [x] 03-02-PLAN.md — Sync engine: outbox enqueue/dequeue, SyncManager with backoff, NetInfo, useSync context
- [x] 03-03-PLAN.md — Reflection wizard: 3-question modal, today's entries drawer, offline-first save
- [x] 03-04-PLAN.md — Auth + Sync UI: Email OTP, Settings sync section, suggestion card, tab badge
- [x] 03-05-PLAN.md — Notifications + nudge: daily reminder service, Settings time picker, welcome-back card

---

### Phase 4: Statistical Insights

**Goal**: Users with at least a week of entries can explore mood trends, tag patterns, and context correlations through charts and views computed entirely from local data — with a graceful "not enough data yet" state for new users.

**Depends on**: Phase 3

**Requirements**: STAT-01, STAT-02, STAT-03, STAT-04, STAT-05, STAT-06

**Research flag**: Standard patterns — SQL aggregation and React Native charting are well-documented; verify Victory Native New Architecture compatibility before implementation

**Key technical components**: react-native-gifted-charts (SVG-based, no Skia), date-fns 3, configurable time-range selector, "not enough data" graceful state (< 7 entries)

**Success Criteria** (what must be TRUE when this phase completes):
1. User can view a mood trend chart filtered to the last week, last month, or all time — the chart updates without a network call
2. User can see which tags appear most often in their logs and which tags cluster together across entries
3. User can explore correlation views showing how their emotional state and energy vary by time of day and activity context
4. A user with fewer than 7 entries sees a warm, informative "not enough data yet" state — no broken charts, no empty grids, no shame language
5. All statistical views are fully functional with no network connectivity — every computation runs against local SQLite data with no LLM dependency

**Plans**: 2 plans

Plans:
- [x] 04-01-PLAN.md — Data layer: install charting deps, mood valence mapping, SQL aggregation queries, useInsights hook
- [x] 04-02-PLAN.md — Insight widgets and dashboard: mood trend chart, tag frequency bars, tag clusters, correlations, time range selector, empty state

---

## Progress

**Execution Order:** 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Product Foundation | 2/2 | Complete | 2026-03-28 |
| 2. Capture and Privacy | 4/4 | Complete | 2026-03-29 |
| 3. Sync and Reflection | 5/5 | Complete | 2026-03-29 |
| 4. Statistical Insights | 2/2 | Complete | 2026-03-29 |

---
*Roadmap created: 2026-03-28*
*Milestone: v1.0 Core Self-Discovery Loop*
