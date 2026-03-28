# Architecture Research

**Domain:** Mobile-first personal tracking / AI-insight journaling app (ADHD)
**Researched:** 2026-03-28
**Confidence:** MEDIUM-HIGH

---

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        Presentation Layer                        │
│                    (React Native / Expo Router)                   │
├────────────────┬─────────────────┬────────────────┬──────────────┤
│  Capture UI    │  Reflection UI  │  Insights UI   │  Settings UI │
│ (log a moment) │ (daily check-in)│ (charts, AI)   │ (prefs/sync) │
└───────┬────────┴────────┬────────┴───────┬────────┴──────┬───────┘
        │                 │                │               │
┌───────┴─────────────────┴────────────────┴───────────────┴───────┐
│                      State Management Layer                       │
│          (Zustand stores + React Query / TanStack Query)          │
└──────────────────────────────┬────────────────────────────────────┘
                               │
┌──────────────────────────────┴────────────────────────────────────┐
│                       Local Data Layer                             │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  expo-sqlite / WatermelonDB  (primary on-device store)       │  │
│  │  • entries, tags, emotions, context                          │  │
│  │  • sync metadata (version, status, timestamps)               │  │
│  └─────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐   │
│  │  SQLite vector table │  │  MMKV (user prefs, session data)  │   │
│  │  (embeddings cache)  │  └──────────────────────────────────┘   │
│  └──────────────────────┘                                          │
└──────────────────────────┬─────────────────────────────────────────┘
                           │ sync engine (queue + conflict resolution)
┌──────────────────────────┴────────────────────────────────────────┐
│                          Sync Engine                               │
│  • Persistent write queue (survives app restarts)                  │
│  • Last-write-wins with version vectors                            │
│  • Retry with exponential backoff                                  │
│  • Online/offline detection triggers pull/push                     │
└──────────────────────────┬────────────────────────────────────────┘
                           │ HTTP / WebSocket
┌──────────────────────────┴────────────────────────────────────────┐
│                      Backend API Layer                             │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  REST / tRPC endpoints  (auth, sync, AI jobs)                │ │
│  └──────────────────────────────────────────────────────────────┘ │
└──────────┬────────────────────────────────────────┬───────────────┘
           │                                        │
┌──────────┴──────────┐              ┌──────────────┴─────────────┐
│   Persistence Layer  │              │      AI / Insight Layer     │
│  PostgreSQL (users, │              │  ┌───────────────────────┐  │
│  synced entries,    │              │  │  LLM API (OpenAI /    │  │
│  aggregates)        │              │  │  Anthropic / Gemini)   │  │
│  pgvector for       │              │  └────────────┬──────────┘  │
│  server-side RAG    │              │               │             │
└─────────────────────┘              │  ┌────────────┴──────────┐  │
                                     │  │  Insight Worker        │  │
                                     │  │  (batch processing,    │  │
                                     │  │  triggered post-sync)  │  │
                                     │  └───────────────────────┘  │
                                     └────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Capture UI | Quick log entry: what happened, emotion, context tags | React Native screen with form + voice note |
| Reflection UI | End-of-day structured check-in with guided prompts | Wizard-style modal, triggered by notification |
| Insights UI | Charts, timelines, AI summaries, pattern cards | Scrollable dashboard with Victory Native / Recharts |
| Settings UI | Sync control, notification prefs, export, privacy | Simple form screens |
| State layer | UI-facing reactive state; bridge between DB and screens | Zustand for local state, React Query for async |
| Local Data Layer | Single source of truth on device; works offline | expo-sqlite or WatermelonDB with schema migrations |
| Embeddings cache | Vector representations of entries for on-device or server-side RAG | SQLite BLOB columns or pgvector extension |
| Sync Engine | Pushes local mutations to server, pulls remote changes | Custom queue + WatermelonDB sync protocol |
| Backend API | Auth, sync endpoints, triggers AI jobs | tRPC or REST on Node.js / Bun |
| PostgreSQL | Durable server storage, multi-device source of truth | Supabase (managed) or self-hosted Postgres |
| AI / Insight Worker | Runs pattern analysis, generates insight summaries | Background job (cron or queue) calling LLM API |

---

## Recommended Project Structure

```
src/
├── app/                     # Expo Router file-based routes
│   ├── (tabs)/
│   │   ├── capture.tsx      # Log a moment
│   │   ├── reflect.tsx      # Daily check-in
│   │   ├── insights.tsx     # Charts and AI cards
│   │   └── settings.tsx     # Prefs and sync
│   ├── _layout.tsx
│   └── +not-found.tsx
│
├── features/                # Feature modules (self-contained)
│   ├── entries/
│   │   ├── components/      # EntryCard, EntryForm, EmotionPicker
│   │   ├── hooks/           # useCreateEntry, useEntries
│   │   ├── store.ts         # Zustand slice for local draft state
│   │   └── api.ts           # React Query hooks hitting sync layer
│   ├── reflections/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── api.ts
│   ├── insights/
│   │   ├── components/      # PatternCard, TrendChart
│   │   ├── hooks/           # useInsights, usePatterns
│   │   └── api.ts           # Fetches AI summaries from backend
│   └── auth/
│       ├── components/
│       └── hooks/
│
├── db/                      # Local database layer
│   ├── schema.ts            # WatermelonDB or Drizzle schema
│   ├── migrations/
│   ├── models/              # Entry, Reflection, InsightCard
│   └── sync/
│       ├── engine.ts        # Push/pull logic
│       └── queue.ts         # Persistent operation queue
│
├── ai/                      # AI integration
│   ├── embeddings.ts        # Convert text → vectors
│   ├── retrieval.ts         # Vector similarity search
│   └── prompts.ts           # Prompt templates (kept separate from LLM call)
│
├── components/              # Shared UI primitives
│   ├── Button.tsx
│   ├── Card.tsx
│   └── DatePicker.tsx
│
├── hooks/                   # Shared hooks (useNetworkState, usePermissions)
├── utils/                   # Pure utility functions
└── constants/               # Colors, routes, enums
```

### Structure Rationale

- **features/:** Each feature owns its components, hooks, and API calls — avoids cross-feature coupling. A feature can be extracted or deleted without ripple effects.
- **db/:** The local data layer is isolated from features. Both the sync engine and models live here; features access data through hooks, not raw DB calls.
- **ai/:** AI logic (embedding generation, retrieval, prompt templates) is isolated from both the UI and the persistence layer, making it easy to swap LLM providers.
- **app/:** Only routing/layout files. No business logic here — screens are thin wrappers that delegate to feature components.

---

## Architectural Patterns

### Pattern 1: Offline-First with Optimistic UI

**What:** All writes go to the local SQLite store immediately. The sync engine queues mutations and pushes them server-side when online. UI reflects the write instantly without waiting for confirmation.

**When to use:** Always, for all data mutations in this app. ADHD users capture in the moment; any network delay kills the habit.

**Trade-offs:** Conflict resolution logic must be written. "Last-write-wins" is sufficient for personal (single-user) data; version vectors add resilience when multi-device later.

**Example:**
```typescript
// useCreateEntry.ts — write to local DB, queue sync
async function createEntry(draft: EntryDraft) {
  // 1. Write locally (instant)
  const entry = await database.write(async () => {
    return await Entry.create(e => {
      e.content = draft.content;
      e.emotion = draft.emotion;
      e.syncStatus = 'pending';
      e.localCreatedAt = Date.now();
    });
  });

  // 2. Sync queue picks it up when online
  syncQueue.enqueue({ type: 'CREATE_ENTRY', id: entry.id });
  return entry;
}
```

### Pattern 2: Dual Insight Layer (Statistical + LLM)

**What:** Two separate insight pipelines feed the Insights UI. Statistical analysis runs on the device over local data (aggregations, streak counts, frequency trends). LLM pattern recognition runs server-side as a background job triggered after sync.

**When to use:** Keep statistical insights fully offline and instant. Reserve LLM calls for richer narrative analysis; they don't need to be real-time.

**Trade-offs:** Two pipelines means two data sources to display. The UI must handle "no LLM insight yet" gracefully (e.g., show stats first, AI card populates later).

**Example data flow:**
```
Local stats (always available):
  entries table → aggregate query → emotion frequency, streak count

LLM insights (after sync):
  server job → last 7 days entries → LLM prompt → InsightCard row → pulled to device
```

### Pattern 3: RAG for Contextual AI Insight

**What:** Entry text is converted to vector embeddings. When the LLM generates insights, relevant past entries are retrieved by semantic similarity and included in the prompt context (Retrieval-Augmented Generation).

**When to use:** Once entry volume exceeds what fits in a single LLM context window (roughly 50+ entries). Without RAG, the LLM only sees recent data; with RAG, it can surface patterns from months ago.

**Trade-offs:**
- Server-side RAG (pgvector): simpler to start, requires sync, full history available.
- On-device RAG (SQLite BLOB + HNSW): complete privacy, works offline, but limited by device compute and storage.
- **Recommendation:** Start server-side (pgvector). Add on-device RAG when/if the self-hosted or local-only story becomes a priority.

### Pattern 4: Event-Driven Insight Generation

**What:** AI insight jobs are triggered by events (post-sync complete, end-of-day timer) rather than on every user action. Insight cards are stored as a separate model and fetched lazily.

**When to use:** Always. Never block the capture or reflection UX on LLM latency.

**Trade-offs:** Insights are slightly stale (hours, not seconds). For a reflective app, this is a feature: insights appear after you've had time to step back.

---

## Data Flow

### Entry Capture Flow

```
User fills EntryForm
    ↓
useCreateEntry hook
    ↓
Entry written to local SQLite (syncStatus: 'pending')
    ↓
UI updates immediately (optimistic)
    ↓
SyncQueue receives CREATE_ENTRY operation
    ↓ (when online)
SyncEngine pushes to backend API
    ↓
Backend stores in PostgreSQL, triggers embedding job
    ↓
Vector embedding stored in pgvector
    ↓
InsightWorker picks up new data (on schedule)
    ↓
InsightCard created on server
    ↓
Device pulls InsightCard on next sync
    ↓
Insights UI renders new pattern card
```

### Daily Reflection Flow

```
End-of-day notification fires
    ↓
User opens ReflectionScreen
    ↓
ReflectionUI pulls today's entries (local DB)
    ↓
AI-generated prompt fetched (from last InsightCard or static prompt)
    ↓
User completes reflection
    ↓
Reflection saved locally (same offline-first path as entries)
    ↓
Synced to backend; triggers next-day prompt generation
```

### Insight Generation Flow (Server Side)

```
Sync complete event fires (or scheduled job)
    ↓
InsightWorker pulls entries since last_analyzed timestamp
    ↓
Statistical aggregation: emotion frequency, tag clusters, streaks
    ↓
RAG retrieval: embed recent entries → search pgvector for similar past entries
    ↓
Construct LLM prompt with: recent entries + RAG context + user prefs
    ↓
LLM call (OpenAI / Anthropic) → narrative insight text
    ↓
InsightCard row inserted (type: 'llm_pattern', user_id, date_range, content)
    ↓
Device pulls on next sync → displayed in Insights tab
```

### State Management

```
Zustand (local UI state)
    ↓ (subscribe)
Feature Components ←→ Mutations (create/update/delete) → Local SQLite → SyncQueue

React Query (async server state)
    ↓
Feature Components ←→ Queries → Backend API → InsightCards, user profile
```

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Single server, managed Postgres (Supabase), direct LLM API calls from worker. SQLite fine on device. |
| 1k-10k users | Background worker queue (BullMQ / Trigger.dev) for insight jobs. Rate-limit LLM calls per user. pgvector handles vector search. |
| 10k-100k users | Horizontal API scaling (stateless). Separate LLM worker fleet. Read replicas for analytics queries. Consider caching frequent insight patterns. |
| 100k+ users | Multi-tenant Postgres partitioning, LLM cost optimization (batch + cache embeddings), CDN for static assets, observability stack critical. |

### Scaling Priorities

1. **First bottleneck:** LLM API cost and rate limits. Fix: batch insight jobs, cache embeddings, deduplicate near-identical prompts with semantic hashing.
2. **Second bottleneck:** Sync endpoint under write load. Fix: idempotent mutation IDs, batched sync payloads, write-ahead queue on the server.
3. **Third bottleneck:** Vector search latency at scale. Fix: pgvector HNSW indexes, limit RAG context window to most recent N days per user.

---

## Anti-Patterns

### Anti-Pattern 1: Blocking Capture on Network

**What people do:** Make an API call to save an entry. Show a loading spinner. Return success only after server confirms.

**Why it's wrong:** Any network hiccup breaks the capture moment. ADHD users are already mid-interrupt; a spinner causes abandonment. The most critical feature (logging) becomes unreliable.

**Do this instead:** Write to local SQLite first, always. Return success immediately. Sync in the background. The user should never see a network state when capturing.

### Anti-Pattern 2: Calling LLM on Every Entry Save

**What people do:** On each save, POST the entry to an LLM endpoint, get a response, show it inline.

**Why it's wrong:** Latency (500ms–5s), cost at scale, and it blocks UX. LLMs are most useful for cross-entry patterns, not per-entry responses.

**Do this instead:** Batch insights via a background worker. LLM runs after sync, over a time window of entries. Results appear as async insight cards.

### Anti-Pattern 3: Storing All Entries in React State

**What people do:** Fetch all entries from the server into a React context or Redux store on app load.

**Why it's wrong:** Memory pressure with large history, slow cold-start, no offline support. Falls apart at scale.

**Do this instead:** Local SQLite is the source of truth. Query it lazily via WatermelonDB observers or Drizzle. Components subscribe to only what they render.

### Anti-Pattern 4: Hard-Coding the LLM Provider

**What people do:** Directly call `openai.chat.completions.create()` from API route handlers.

**Why it's wrong:** Locks you to one provider. Expensive. No fallback if provider is down. Can't A/B test models.

**Do this instead:** Abstract LLM calls behind a thin `ai/` module with a provider interface. Start with one provider; swap or add alternatives without changing callers.

### Anti-Pattern 5: Skipping Schema Migrations

**What people do:** Mutate the SQLite schema in place during development, without a migration system.

**Why it's wrong:** First user update breaks the app. Data loss or crashes when schema and data diverge.

**Do this instead:** Use WatermelonDB's migration API or Drizzle migrations from day one. Every schema change is a versioned migration. Test migrations with realistic data before shipping.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| LLM API (OpenAI / Anthropic) | Server-side only, called from InsightWorker | Never call LLM from mobile client directly (exposes API key, bad UX) |
| Push Notifications (Expo / FCM / APNs) | Backend sends notification via Expo Push API after insight ready | Triggerable end-of-day reflection reminders |
| Supabase (or Postgres + Auth) | tRPC/REST → Postgres via Prisma or Drizzle on server | Supabase is convenient starter; PocketBase is self-hosted alternative |
| Vector DB (pgvector) | Server-side only, embedded in Postgres | Start here; on-device SQLite BLOB embeddings are an option for local-only v2 |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Feature hooks ↔ Local DB | WatermelonDB observers or Drizzle queries | Features never import raw SQLite; always use model layer |
| Local DB ↔ Sync Engine | Sync engine reads pending queue; writes synced timestamps | Sync engine is the only thing that touches sync metadata |
| Sync Engine ↔ Backend API | REST or tRPC with idempotency keys | Mutations include a stable localId so server deduplicates retries |
| Backend API ↔ InsightWorker | Database event / job queue | Worker reads new entries after sync; writes InsightCard rows |
| InsightWorker ↔ LLM API | HTTP POST via abstraction layer | Prompts in `ai/prompts.ts`; worker does not know which LLM is used |

### Build Order Implications

The component dependency graph dictates this build sequence:

```
1. Local DB schema + migrations (everything else depends on this)
   ↓
2. Entry capture (core loop: write to local DB, offline-first)
   ↓
3. Sync engine (pushes local entries to server; enables multi-device)
   ↓
4. Statistical insights (local queries; no LLM needed; visible quickly)
   ↓
5. Daily reflection (depends on entry capture being solid)
   ↓
6. Backend AI worker + LLM integration (depends on sync delivering data)
   ↓
7. RAG / embedding pipeline (depends on volume of entries existing)
   ↓
8. Charts / explorable views (depends on having real data to show)
```

Do not start the LLM layer until the sync layer is working. Without reliable sync, the AI worker has stale or missing data and results are misleading.

---

## Sources

- [How to Implement Offline-First Architecture in React Native (Jan 2026)](https://oneuptime.com/blog/post/2026-01-15-react-native-offline-architecture/view) — MEDIUM confidence (WebSearch, content verified via WebFetch)
- [Offline-First React Native Apps with Expo, WatermelonDB, and Supabase — Supabase Blog](https://supabase.com/blog/react-native-offline-first-watermelon-db) — MEDIUM confidence
- [Local-First Architecture with Expo — Expo Official Docs](https://docs.expo.dev/guides/local-first/) — HIGH confidence (official documentation)
- [Expo App Folder Structure Best Practices — Expo Official Blog](https://expo.dev/blog/expo-app-folder-structure-best-practices) — HIGH confidence (official)
- [Emerging Architectures for LLM Applications — a16z](https://a16z.com/emerging-architectures-for-llm-applications/) — MEDIUM confidence (verified via WebFetch)
- [Contextual AI Journaling: MindScape App — PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11275533/) — MEDIUM confidence (peer-reviewed research, verified via WebFetch)
- [On-Device RAG for App Developers — Google Developer Experts, Feb 2026](https://medium.com/google-developer-experts/on-device-rag-for-app-developers-embeddings-vector-search-and-beyond-47127e954c24) — MEDIUM confidence (verified via WebFetch)
- [On-Device LLMs: State of the Union 2026 — Meta AI Research](https://v-chandra.github.io/on-device-llms/) — LOW confidence (not fetched, informational reference)
- [Are Local LLMs on Mobile a Gimmick? — Callstack 2025](https://www.callstack.com/blog/local-llms-on-mobile-are-a-gimmick) — LOW confidence (WebSearch only)

---

*Architecture research for: ADHD self-tracking / personal insight mobile app*
*Researched: 2026-03-28*
