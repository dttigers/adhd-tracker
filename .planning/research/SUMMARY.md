# Project Research Summary

**Project:** ADHD Tracker
**Domain:** Mobile-first personal tracking / AI-insight journaling app (ADHD self-discovery)
**Researched:** 2026-03-28
**Confidence:** MEDIUM-HIGH

## Executive Summary

This is a mobile-first personal insight app for adults who are newly diagnosed with ADHD and in self-discovery mode — not a productivity tool, symptom manager, or habit enforcer. Experts building in this space use an offline-first architecture anchored by local SQLite persistence, with optional cloud sync added incrementally. The recommended stack is Expo SDK 55 + Drizzle ORM + expo-sqlite for the data layer, Zustand for UI state, NativeWind 4.1 for styling, and the Vercel AI SDK for a provider-agnostic LLM integration. This combination is well-documented, New Architecture-compatible, and allows the app to ship a local-only v1 without any cloud dependency.

The core product loop — quick-capture logging, daily reflection prompts, and AI-powered pattern synthesis — must be built in strict dependency order. The local data layer and capture UX come first; LLM insights cannot be built until sync delivers reliable data, and statistical analysis cannot surface patterns until users have 2-4 weeks of entries. Premature AI integration produces hallucinated patterns that destroy user trust. The recommended build order is: schema + migrations → capture UI → sync engine → statistical layer → reflection prompts → LLM insight worker → RAG pipeline → charts and explorable views.

The most dangerous risks in this domain are not technical — they are psychological and product-level. ADHD users are acutely sensitive to shame triggers (streak mechanics, "you missed X days" language, empty calendar grids) and will abandon the app silently rather than complain. The wrong product framing — building a task manager or habit tracker instead of a self-insight tool — is equally fatal and harder to recover from. Security is non-negotiable from day one: mental health diary data is among the most sensitive data a user can generate, and a local-first posture with encrypted storage is the correct default, not an upgrade.

## Key Findings

### Recommended Stack

Expo SDK 55 (React Native 0.83, New Architecture enabled by default) is the correct mobile platform for this project. It ships first-party modules for SQLite, notifications, haptics, and secure storage, and supports Drizzle ORM's Expo SQLite driver with live query hooks. Drizzle is the only ORM with a first-class Expo SQLite integration and type-safe schema propagation from database to component — eliminating an entire class of runtime type errors in data-heavy apps. NativeWind 4.1 (stable) provides Tailwind utility classes in React Native without New Architecture compatibility issues that affect v3. The Vercel AI SDK handles LLM integration in a provider-agnostic way with streaming support via `expo/fetch`.

**Core technologies:**
- **Expo SDK 55 + React Native 0.83:** Mobile platform — New Architecture default, fastest path to shipping, first-party module ecosystem
- **expo-sqlite + Drizzle ORM 0.44:** Local persistence — type-safe SQL, live query hooks, in-device debugging via Drizzle Studio
- **Zustand 5:** Global UI state — centralized store for session, active log, filter state; simpler than Redux, better fit than Jotai for interconnected state
- **react-native-mmkv 4:** Key-value preferences — synchronous, 20x faster than AsyncStorage, Nitro Module for New Architecture
- **Vercel AI SDK 4 + @ai-sdk/openai or @ai-sdk/anthropic:** LLM integration — provider-agnostic, streaming-capable, Zod validation for structured outputs
- **NativeWind 4.1 + react-native-reanimated 4:** UI/animation — Tailwind utility classes, 120fps worklet animations, swipe gestures
- **expo-secure-store:** Encrypted secrets — stores user-provided API keys; never use MMKV or AsyncStorage for secrets
- **date-fns 3:** Date utilities — tree-shakeable, TypeScript-first, required for pattern aggregation by day/week/month
- **Zod 3:** Runtime validation — validate all LLM JSON responses before writing to DB; AI outputs are untrustworthy at runtime

### Expected Features

The feature research identified a clear MVP set, a validated v1.x upgrade set, and features that should be deferred or avoided entirely. The anti-feature list is as important as the feature list: streak mechanics, task management, clinical symptom scoring, and gamification with failure states are all actively harmful for this user population and should be explicitly excluded from the roadmap.

**Must have (table stakes for v1):**
- Quick-capture moment logging (text + emoji mood + context tags) — core data collection loop; missing this means the app cannot function
- Daily end-of-day reflection prompt with push notification — anchors habit, builds the data corpus needed for analysis
- Timeline / history view — makes the app feel alive; confirms data is persisting
- Search past entries — retrieval is half the value; ADHD users forget they logged things
- Privacy / PIN or biometric lock — emotional data requires this from day one; users will not trust without it
- Data persistence and sync — losing personal history causes unrecoverable trust damage
- Flexible entry cadence (no streak mechanics, no guilt) — foundational UX philosophy that must be present from launch
- Structured ADHD-specific prompt categories (executive function, emotional regulation, hyperfocus, RSD) — low build cost, high perceived value

**Should have (v1.x, after core loop is validated):**
- Statistical trend analysis (mood over time, energy patterns, tag correlations) — requires 2-4 weeks of user data first
- AI/LLM narrative pattern synthesis — requires statistical layer and data quality validation first
- Energy + context correlation morning check-in — requires end-of-day prompt adoption first
- Gentle re-engagement nudge after absence — requires retention data showing gap dropout pattern
- Psychoeducation layer tied to detected patterns — requires LLM synthesis to be live first

**Defer to v2+:**
- "Living document" / How I Work summary card — requires LLM synthesis + substantial data + significant design work
- Multi-user capability — adds auth, privacy, and sharing surface not needed in v1
- Wearable / biometric enrichment — valuable only when qualitative base is strong
- Social / accountability features — privacy architecture and trust must be established first
- Export / share insights with therapist — HIPAA and data handling implications

### Architecture Approach

The recommended architecture is offline-first with local SQLite as the single source of truth, a persistent sync queue for cloud backup, and a separate background AI insight worker that runs asynchronously after sync completes. This separation of concerns is critical: the capture UX must never block on network or LLM latency. Statistical insights (aggregations over local data) are always available offline; LLM insights arrive asynchronously as insight cards pulled from the server after sync. A dual insight layer (statistical + LLM) is the correct pattern — it provides immediate value from local data and richer narrative insight from the AI layer once sufficient data exists.

**Major components:**
1. **Capture UI (offline-first)** — Quick log entry form; writes to local SQLite immediately; sync queue picks up asynchronously; user never sees a network state during capture
2. **Local Data Layer (expo-sqlite + Drizzle)** — Single source of truth on device; schema migrations from day one; `useLiveQuery` hooks for reactive UI updates
3. **Sync Engine** — Persistent write queue (survives app restarts); last-write-wins conflict resolution; retry with exponential backoff; triggers server-side processing after push
4. **Reflection UI** — End-of-day wizard-style modal triggered by notification; pulls today's entries from local DB; saves offline-first same as capture
5. **Statistical Insight Layer** — Local SQL aggregations (emotion frequency, tag clusters, trend lines); fully offline; always available; no LLM dependency
6. **Backend AI Insight Worker** — Batch LLM job triggered post-sync; RAG retrieval from pgvector; produces InsightCard rows pulled to device on next sync; never blocks UI
7. **Insights UI** — Async dashboard; shows statistical results immediately; LLM cards populate when available; graceful "not enough data yet" state for new users

### Critical Pitfalls

1. **Friction kills logging before patterns can form** — The capture flow must complete in under 15 seconds; all fields except a single text input must be optional; prototype with a timer before finalizing the form. Any required field kills daily use for ADHD users.

2. **Shame spirals from missed logging (streaks, gaps, absence language)** — Do not build streak counters, empty calendar grids, "you haven't logged today" notifications, or any UI element that surfaces absence. Show only what was logged, never what wasn't. This is a clinical pattern, not a preference.

3. **LLM hallucinated patterns presented as authoritative insights** — Gate all AI pattern synthesis behind a minimum data threshold (20+ entries, 2+ weeks). Require the LLM to cite specific entry dates in every insight. Use tentative language ("It looks like...", "You might want to notice...") never declarative ("You tend to...", "You always..."). Display explicit uncertainty at low data volumes.

4. **Over-engineering the tracking schema upfront** — Start with one text field and a timestamp. Add structured fields only when user behavior demonstrates demand. Every field added to the capture form reduces daily logging frequency. The schema must be extensible, not comprehensive from day one.

5. **Sensitive mental health data without proper security** — Design local-first from the start; encrypted SQLite storage from day one; no third-party analytics SDK that can access journal content; API keys stored in expo-secure-store never MMKV; cloud sync is opt-in with explicit user decision. Security cannot be retrofitted without trust damage.

6. **Building the wrong product (productivity tool vs. self-insight tool)** — The user is a newly diagnosed adult in self-discovery mode, not someone who needs to be more productive or compliant. Every feature must pass the test: "Does this help a newly diagnosed person understand themselves better?" Task managers, habit trackers, and medication reminders are wrong product for this user.

## Implications for Roadmap

Based on the dependency graph from ARCHITECTURE.md and the pitfall-to-phase mapping from PITFALLS.md, a 5-phase build order is recommended. The ordering is dictated by hard technical dependencies: everything depends on the schema, LLM depends on sync, RAG depends on entry volume. The psychological pitfalls (shame mechanics, wrong product framing) must be addressed at product definition level before any code is written.

### Phase 0: Product Definition and Design Foundation
**Rationale:** The most expensive mistake in this domain is building the wrong product. Writing the user model and anti-shame design rules before any feature list prevents irreversible product-level errors. This phase has no technical dependencies but unblocks everything else.
**Delivers:** User model document ("newly diagnosed adult, self-discovery mode"); anti-shame UX design rules; confirmed feature inclusion/exclusion list; app navigation structure; design system foundation (NativeWind, color palette, typography)
**Addresses:** FEATURES.md anti-features list (task management, streaks, clinical scoring, gamification with failure states)
**Avoids:** Pitfall 7 (wrong product for user), Pitfall 2 (shame spiral from absence tracking)
**Research flag:** Standard patterns — no deeper research needed; user model is well-defined from pitfalls research

### Phase 1: Core Infrastructure and Capture Loop
**Rationale:** The local database schema and offline-first capture flow are the foundation everything else builds on. Drizzle schema must exist before any feature can read or write data. Schema migrations must be in place before the first user. The capture flow must be friction-tested before any downstream features are built on top of it.
**Delivers:** expo-sqlite + Drizzle schema with migrations; Expo Router navigation shell with 4 tab screens (capture, reflect, insights, settings); quick-capture logging form (text + emoji mood + context tags); timeline history view; full-text search (FTS5 indexed); PIN/biometric lock; FlashList virtualized entry list; haptic feedback on log submission
**Uses:** expo-sqlite, Drizzle ORM, Expo Router, NativeWind 4.1, react-native-reanimated 4, expo-haptics, expo-secure-store
**Implements:** Local Data Layer, Capture UI, Settings UI shell
**Avoids:** Pitfall 1 (friction — time the capture flow under 15 seconds before moving on), Pitfall 4 (over-engineered schema — defer optional fields to later phases), Pitfall 6 (security — encrypted storage from day one)
**Research flag:** Standard patterns — well-documented Expo + Drizzle setup; no deeper research needed

### Phase 2: Sync, Reflection, and Engagement
**Rationale:** Cloud sync enables multi-device use and prevents data loss, which is table-stakes trust. The daily reflection prompt builds the data corpus that makes pattern analysis possible — without it, LLM insights have insufficient signal. The gentle re-engagement nudge prevents the gap-dropout pattern. This phase must come before the AI layer because the AI worker depends on reliable sync delivering data to the server.
**Delivers:** Persistent sync queue with retry and conflict resolution; optional cloud backend (Supabase or Postgres); end-of-day reflection prompt (wizard-style modal, 3-5 ADHD-specific questions); opt-in push notifications (user-scheduled, no defaults); gentle re-engagement nudge after absence (no streak language); ADHD-specific prompt categories (executive function, emotional regulation, hyperfocus, RSD)
**Uses:** TanStack Query (for server state), expo-notifications, Supabase (managed Postgres) or self-hosted
**Implements:** Sync Engine, Reflection UI, Notification system
**Avoids:** Pitfall 2 (shame — all notification copy audited for absence/failure language before implementation), Pitfall 5 (notification fatigue — default is zero scheduled notifications; opt-in only)
**Research flag:** Needs research — sync conflict resolution patterns and Supabase integration specifics warrant a research-phase pass before implementation

### Phase 3: Statistical Insight Layer
**Rationale:** Statistical aggregations run entirely on local data and are always available offline. They provide immediate, trustworthy value once users have 2+ weeks of entries and serve as the data-quality gate that validates patterns before the LLM layer is activated. Building statistics before LLM means the team understands what the data actually shows before asking an LLM to narrate it.
**Delivers:** Mood over time trend charts; energy and focus pattern aggregations; tag frequency and cluster analysis; correlation views (e.g., context tags vs. emotional state); "not enough data yet" graceful state for new users; data threshold checks that gate AI readiness; statistical foundation for LLM prompt construction
**Uses:** date-fns, Victory Native (charts), Drizzle live queries
**Implements:** Statistical Insight Layer, Insights UI (statistical view)
**Avoids:** Pitfall 3 (hallucinated patterns — statistics reveal what the data actually contains before LLM adds narrative)
**Research flag:** Standard patterns — SQL aggregation and charting are well-documented; no deeper research needed

### Phase 4: AI Insight Worker and LLM Integration
**Rationale:** The LLM insight layer depends on sync (Phase 2) and data quality validation (Phase 3). Building it fourth prevents hallucinated insights on sparse data and ensures the AI worker has reliable input. The insight worker runs asynchronously post-sync — it must never block the capture or reflection UX.
**Delivers:** Server-side insight worker (triggered post-sync); LLM prompt templates with tentative language register; data-quality gates (minimum 20 entries, 2 weeks before insights generate); entry citation requirement in every AI output; InsightCard model (pulled to device on sync); explicit uncertainty display at low data volumes; provider-agnostic LLM abstraction layer (swappable between OpenAI and Anthropic); Zod validation of all LLM JSON responses before persistence
**Uses:** Vercel AI SDK 4, @ai-sdk/openai or @ai-sdk/anthropic, Zod, pgvector (server-side RAG)
**Implements:** Backend AI Insight Worker, AI abstraction layer (ai/ module)
**Avoids:** Pitfall 3 (hallucinated patterns — data gates, citation requirements, tentative language enforced as implementation constraints not afterthoughts)
**Research flag:** Needs research — RAG implementation details, pgvector setup, Vercel AI SDK streaming on mobile, LLM prompt engineering for ADHD insight synthesis all warrant a research-phase pass

### Phase 5: Advanced Insights and "Living Document"
**Rationale:** The "How I Work" summary card and living document require LLM synthesis (Phase 4) plus substantial accumulated data — this cannot be validated until real users have 4+ weeks of data. Deferring this phase prevents premature investment in the highest-complexity feature before data quality is confirmed.
**Delivers:** "Living document" auto-updating user insight profile; "How I Work" summary card (human-readable self-knowledge synthesis); optional psychoeducation layer tied to detected patterns; RAG pipeline expansion (on-device embedding option for privacy-first users); charts and explorable pattern views; optional on-device LLM via react-native-ai (privacy mode)
**Implements:** Full Insights UI, RAG pipeline, Living document model
**Avoids:** Pitfall 3 (insights presented as authoritative — maintains tentative language and citation requirements from Phase 4)
**Research flag:** Needs research — "living document" UX patterns, on-device LLM viability for 1-3B models on target devices, psychoeducation content sourcing from evidence-based ADHD literature

### Phase Ordering Rationale

- **Schema first, always:** Everything in the app depends on the Drizzle schema. Migrations must be in place before any user data is written. This is not optional.
- **Capture before analysis:** The analysis pipeline has nothing to analyze until the capture loop works and users are logging. Statistical and AI layers are downstream consumers of capture data.
- **Sync before AI:** The server-side insight worker depends on receiving data via sync. Without reliable sync, the AI worker has stale or incomplete data and produces misleading results.
- **Statistics before LLM:** Statistical analysis reveals what the data actually contains, which (a) serves as the data-quality gate for LLM activation, and (b) informs better LLM prompt construction.
- **Psychological safety baked in at Phase 0:** Anti-shame design rules established before any code prevents the most expensive mistakes (streak mechanics, absence language, wrong product framing) from ever being implemented.

### Research Flags

Phases needing deeper research during planning:
- **Phase 2 (Sync):** Sync conflict resolution patterns, Supabase Realtime vs. custom sync, persistent queue implementation on React Native — multiple viable approaches with different trade-offs
- **Phase 4 (AI Worker):** RAG implementation with pgvector, Vercel AI SDK streaming on Expo mobile, LLM prompt engineering for ADHD pattern synthesis, data-quality gate implementation — high complexity with evolving ecosystem

Phases with standard patterns (skip research-phase):
- **Phase 0 (Product Definition):** User model is well-specified from pitfalls research; no technical unknowns
- **Phase 1 (Core Infrastructure):** Expo + Drizzle + expo-sqlite is well-documented with official guides; standard setup
- **Phase 3 (Statistical Layer):** SQL aggregations and React Native charting are established patterns; Victory Native is well-documented

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Core stack verified against official Expo SDK 55 docs, Drizzle docs, Vercel AI SDK docs; version compatibility matrix confirmed; AI integration is MEDIUM due to rapidly evolving ecosystem |
| Features | MEDIUM | Competitor analysis cross-referenced with academic sources (PMC peer-reviewed studies); no primary user research conducted; findings consistent across multiple independent sources |
| Architecture | MEDIUM-HIGH | Offline-first pattern well-documented via official Expo local-first guide and Supabase blog; LLM architecture from a16z and academic research; sync specifics are MEDIUM confidence |
| Pitfalls | MEDIUM-HIGH | Multiple corroborating sources including peer-reviewed research (Frontiers, PMC, Nature); shame spiral patterns clinically documented; security findings from BleepingComputer corroborated by academic sources |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address

- **Sync implementation specifics:** The research confirms that sync is required and offline-first is the correct posture, but does not prescribe a specific sync implementation. Supabase Realtime, custom write queue, or WatermelonDB's sync protocol are all viable — this decision should be made in Phase 2 planning with a dedicated research pass.
- **LLM prompt engineering for ADHD insight synthesis:** The research establishes the language register (tentative, citation-required) and data-quality gates, but does not provide tested prompt templates. Phase 4 planning needs prompt design research and iteration.
- **Data threshold calibration:** The research cites "20+ entries, 2+ weeks" as a minimum for LLM insight activation, but this threshold should be validated against real usage patterns. Start conservative; adjust based on early user data.
- **On-device LLM viability:** The react-native-ai library is experimental as of research date. Phase 5's local AI option should be treated as a conditional feature gated on library maturity at the time of implementation.
- **Chart library selection:** Victory Native is recommended for React Native charting, but the research did not evaluate current alternatives (Recharts in web view, Skia-based charts). Verify Victory Native's New Architecture compatibility before Phase 3 implementation.

## Sources

### Primary (HIGH confidence)
- Expo SDK 55 changelog and official docs — stack compatibility, New Architecture status, first-party module versions
- Drizzle ORM Expo SQLite docs — ORM integration, live query hooks, migration patterns
- Vercel AI SDK Expo getting started — streaming on mobile, `expo/fetch` requirement
- NativeWind v5 migration guide — confirms v4.1 stable, v5 in preview
- Reanimated v4 migration docs — New Architecture compatibility, API changes
- PMC: "Journaling with large language models: a novel UX paradigm for AI-driven personal health management" (2025) — LLM journaling patterns, hallucination risks
- Frontiers in Public Health: "Applications for the management of ADHD: a systematic review" (2025) — ADHD app feature effectiveness
- Nature Scientific Reports: "'My AI is Lying to Me': User-reported LLM hallucinations in AI mobile apps reviews" (2025) — hallucination risk in production AI apps
- PMC: "How Self-tracking and the Quantified Self Promote Health and Well-being" — over-tracking burnout patterns
- Local-First Architecture with Expo — Expo Official Docs

### Secondary (MEDIUM confidence)
- Expo local-first architecture guide — offline-first patterns, sync engine recommendations
- Supabase blog: "Offline-First React Native Apps with Expo, WatermelonDB, and Supabase" — sync implementation reference
- a16z: "Emerging Architectures for LLM Applications" — RAG and event-driven insight patterns
- PMC: "Contextual AI Journaling: MindScape App" — AI journaling architecture precedent
- Competitor product pages: Bearable, Inflow, Lunatask, Reflection.app — feature landscape validation
- Klarity Health: "Breaking The Chain: Why Streak Features Fail ADHD Users" — shame spiral mechanics
- ADDitude Magazine: "Shame Cycle with ADHD" — clinical corroboration of shame avoidance patterns
- BleepingComputer: "Android mental health apps with 14.7M installs filled with security flaws" — security baseline risks
- react-native-mmkv v4 GitHub — Nitro Module confirmation

### Tertiary (LOW confidence)
- Brain.fm: "Focus Apps for ADHD 2026 Analysis" — vendor blog, useful for feature landscape orientation only
- Make10000hours: "ADHD Productivity Apps Framework" — single blog post, corroborates feature prioritization direction
- Callstack: "Are Local LLMs on Mobile a Gimmick?" (2025) — on-device LLM trade-offs; not fully verified
- Appbot: "App Push Notification Best Practices for 2026" — notification fatigue statistics; corroborates behavioral patterns from higher-confidence sources

---
*Research completed: 2026-03-28*
*Ready for roadmap: yes*
