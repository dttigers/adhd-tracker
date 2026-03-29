# Requirements: ADHD Tracker

**Defined:** 2026-03-28
**Core Value:** Help the user understand how they operate with ADHD so they can work with their brain, not against it.

## v1.0 Requirements

Requirements for v1.0 Core Self-Discovery Loop. Each maps to roadmap phases.

### Product Foundation

- [x] **FOUND-01**: App enforces anti-shame UX rules — no streaks, no absence language, no empty calendar grids, no "you missed" notifications
- [x] **FOUND-02**: ADHD-specific prompt categories are defined (executive function, emotional regulation, hyperfocus, RSD, sensory, time blindness)
- [x] **FOUND-03**: Design system established with NativeWind — color palette, typography, spacing, component primitives
- [x] **FOUND-04**: App navigation shell with tab-based routing (Capture, Reflect, Insights, Settings)

### Capture

- [x] **CAPT-01**: User can create a moment log entry with free-text description
- [x] **CAPT-02**: User can select emoji mood with log entry
- [x] **CAPT-03**: User can add context tags to log entry (location, activity, people, energy level)
- [x] **CAPT-04**: Capture flow completes in under 15 seconds — only text is required, all other fields optional
- [x] **CAPT-05**: User sees haptic feedback on successful log submission
- [x] **CAPT-06**: User can view scrollable timeline of past entries (FlashList virtualized)
- [x] **CAPT-07**: User can search past entries via full-text search (FTS5 indexed)
- [x] **CAPT-08**: User can edit own past entries
- [x] **CAPT-09**: User can delete own past entries

### Privacy & Security

- [x] **PRIV-01**: User can enable PIN lock on app launch
- [x] **PRIV-02**: User can enable biometric (Face ID / fingerprint) lock on app launch
- [x] **PRIV-03**: All journal data stored in encrypted local SQLite database
- [x] **PRIV-04**: API keys and secrets stored in expo-secure-store, never in plain storage

### Sync

- [x] **SYNC-01**: All entries persist locally first (offline-first) — app works without network
- [x] **SYNC-02**: Persistent write queue syncs to cloud when connectivity available (survives app restart)
- [x] **SYNC-03**: Last-write-wins conflict resolution for concurrent edits
- [x] **SYNC-04**: Sync retries with exponential backoff on failure
- [x] **SYNC-05**: User can see sync status indicator (synced / pending / error)
- [x] **SYNC-06**: Cloud sync is opt-in — user explicitly chooses to enable

### Reflection

- [x] **REFL-01**: User receives end-of-day reflection prompt via push notification (user-scheduled time, opt-in)
- [x] **REFL-02**: Reflection is a wizard-style modal with 3-5 ADHD-specific questions about the day
- [x] **REFL-03**: Reflection pulls today's logged entries for context during review
- [x] **REFL-04**: Reflection saves offline-first same as capture entries
- [x] **REFL-05**: User can skip reflection without penalty or guilt messaging
- [x] **REFL-06**: Gentle re-engagement nudge after extended absence — warm, no streak/failure language

### Statistical Insights

- [ ] **STAT-01**: User can view mood trend chart over configurable time range (week / month / all)
- [ ] **STAT-02**: User can view tag frequency analysis — most common tags, how often each appears
- [ ] **STAT-03**: User can view tag cluster analysis — which tags appear together
- [ ] **STAT-04**: User can view context correlations — e.g., emotional state by time of day, energy by activity
- [ ] **STAT-05**: Insights show graceful "not enough data yet" state when fewer than 7 entries exist
- [ ] **STAT-06**: All statistical views are computed from local data — fully offline, no LLM dependency

## v1.1 Requirements

Deferred to next milestone. Requires v1.0 data foundation.

### AI Insights

- **AI-01**: Server-side insight worker generates pattern narratives post-sync
- **AI-02**: LLM uses tentative language ("It looks like...", "You might notice...")
- **AI-03**: Data-quality gates — minimum 20 entries, 2 weeks before insights generate
- **AI-04**: Every AI insight cites specific entry dates
- **AI-05**: InsightCard model pulled to device on sync
- **AI-06**: Provider-agnostic LLM abstraction (OpenAI / Anthropic swappable)

### Living Document

- **LIVE-01**: Auto-updating "How I Work" summary card
- **LIVE-02**: Psychoeducation layer tied to detected patterns
- **LIVE-03**: RAG pipeline for context-aware insight retrieval

## Out of Scope

| Feature | Reason |
|---------|--------|
| Streak mechanics / streak counters | Clinically harmful for ADHD users — triggers shame spirals |
| Task management / to-do lists | Wrong product — this is self-insight, not productivity |
| Medication tracking | Different domain, adds complexity, regulatory concerns |
| Clinical symptom scoring (DSM checklists) | Not a diagnostic tool — self-discovery framing |
| Gamification with failure states | Shame trigger — ADHD users abandon silently |
| Social / community features | Personal tool first — privacy architecture not ready |
| Therapist/coach sharing | HIPAA implications, defer to v2+ |
| OAuth / social login | Email/password sufficient, adds complexity |
| Video/audio entries | Storage/bandwidth costs, text captures the insight |
| Real-time collaboration | Single-user v1, multi-user later |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Complete |
| FOUND-02 | Phase 1 | Complete |
| FOUND-03 | Phase 1 | Complete |
| FOUND-04 | Phase 1 | Complete |
| CAPT-01 | Phase 2 | Complete |
| CAPT-02 | Phase 2 | Complete |
| CAPT-03 | Phase 2 | Complete |
| CAPT-04 | Phase 2 | Complete |
| CAPT-05 | Phase 2 | Complete |
| CAPT-06 | Phase 2 | Complete |
| CAPT-07 | Phase 2 | Complete |
| CAPT-08 | Phase 2 | Complete |
| CAPT-09 | Phase 2 | Complete |
| PRIV-01 | Phase 2 | Complete |
| PRIV-02 | Phase 2 | Complete |
| PRIV-03 | Phase 2 | Complete |
| PRIV-04 | Phase 2 | Complete |
| SYNC-01 | Phase 3 | Complete |
| SYNC-02 | Phase 3 | Complete |
| SYNC-03 | Phase 3 | Complete |
| SYNC-04 | Phase 3 | Complete |
| SYNC-05 | Phase 3 | Complete |
| SYNC-06 | Phase 3 | Complete |
| REFL-01 | Phase 3 | Complete |
| REFL-02 | Phase 3 | Complete |
| REFL-03 | Phase 3 | Complete |
| REFL-04 | Phase 3 | Complete |
| REFL-05 | Phase 3 | Complete |
| REFL-06 | Phase 3 | Complete |
| STAT-01 | Phase 4 | Pending |
| STAT-02 | Phase 4 | Pending |
| STAT-03 | Phase 4 | Pending |
| STAT-04 | Phase 4 | Pending |
| STAT-05 | Phase 4 | Pending |
| STAT-06 | Phase 4 | Pending |

**Coverage:**
- v1.0 requirements: 35 total
- Mapped to phases: 35
- Unmapped: 0

---
*Requirements defined: 2026-03-28*
*Last updated: 2026-03-29 after Phase 3 completion*
