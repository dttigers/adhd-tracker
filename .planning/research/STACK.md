# Stack Research

**Domain:** Mobile-first personal tracking app with AI/LLM insights (ADHD self-discovery)
**Researched:** 2026-03-28
**Confidence:** HIGH (core stack verified against official docs and Context7; AI integration MEDIUM due to rapidly evolving ecosystem)

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Expo SDK | 55.x | Mobile app platform | Current stable as of Feb 2026; ships React Native 0.83 + React 19.2. New Architecture enabled by default. Start here unless you have a confirmed native module blocker — vastly faster to ship than bare React Native. |
| React Native | 0.83 | Cross-platform mobile runtime | Bundled with Expo SDK 55. New Architecture (JSI + Fabric + TurboModules) is stable and default — synchronous JS-to-native calls, 60fps guaranteed on Fabric renderer. |
| TypeScript | 5.x | Language | Non-negotiable for a data-heavy app. Drizzle ORM's schema types propagate through the entire stack; losing them means losing correctness guarantees at query boundaries. |
| Expo Router | ~4.x (ships with SDK 55) | File-based navigation | Built on React Navigation, adds file-system routing, deep linking, and web support. Preferred over bare React Navigation for new projects — less boilerplate, automatic deep links, easier to navigate between auth/tab/modal stacks. |

### Database & State

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| expo-sqlite | ~15.x (ships with SDK 55) | Local SQLite persistence | First-party Expo module, fully supports New Architecture. Backs all log entries, emotion tags, and pattern data. Enables local-only or self-hosted posture — no cloud dependency for data at rest. |
| Drizzle ORM | ~0.44.x | Type-safe SQL ORM for Expo SQLite | Only ORM with a first-class Expo SQLite driver and live query hooks (`useLiveQuery`). Schema types flow from DB to component — zero manual type duplication. `useMigrations` hook prevents race conditions on app startup. Drizzle Studio Expo plugin enables in-device database debugging. |
| Zustand | ~5.x | Global app state (UI state, auth, preferences) | Centralized store beats Context for cross-cutting state (e.g., current user session, pending log draft). Simpler than Redux. For this app, Jotai's atom model is overkill — state is mostly interconnected (session, current log, filter state), not independent atoms. |
| react-native-mmkv | ~4.x (v4 is a Nitro Module) | Fast key-value storage for preferences/settings | 20x faster than AsyncStorage, synchronous API. Use for user preferences, theme, notification settings — anything that doesn't belong in SQLite. v4 is now a Nitro Module (New Architecture native). |

### AI / Insight Layer

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vercel AI SDK (`ai`) | ~4.x | Unified LLM client | Provider-agnostic: works with OpenAI, Anthropic, local models, and Vercel AI Gateway. `useChat` and `useCompletion` hooks handle streaming out of the box. Critical: must use `expo/fetch` (not native fetch) to enable streaming on mobile. Requires Expo 52+. |
| `@ai-sdk/openai` or `@ai-sdk/anthropic` | current | Cloud LLM provider | Use OpenAI (gpt-4o-mini for cost) or Anthropic (claude-haiku) for cloud-backed pattern analysis. Both are Vercel AI SDK providers — swappable without rewriting call sites. |
| Callstack `react-native-ai` | current (experimental) | On-device LLM execution | Wraps MLC LLM engine with Vercel AI SDK compatibility. Use for privacy-first, offline-capable inference. Models 1-3B work on most modern phones; 4-7B on high-end devices. This is for future phases — start cloud, add local as an enhancement. |

### UI & Styling

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| NativeWind | 4.1.x (stable) | Tailwind utility classes in React Native | v4.1.x is the proven-stable choice for production as of early 2026. v5 exists in preview but not yet production-ready. Do not use v3 — it is incompatible with New Architecture. Tailwind's mobile-first mental model maps directly to this app's needs. |
| react-native-reanimated | 4.x | Animations and gesture-driven interactions | v4 is New Architecture only — correct choice since we're on SDK 55. Worklet-based animations run at 120fps off the JS thread. Required for swipe-to-dismiss log cards and smooth transitions. Note: v4 renamed `runOnJS`→`scheduleOnRN`. |
| react-native-gesture-handler | ~2.x | Low-level gesture primitives | Ships with Expo, tight integration with Reanimated. Required for swipe gestures on log entries. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| TanStack Query (`@tanstack/react-query`) | ~5.x | Server state + async cache | Use when adding any cloud sync or remote API calls (LLM requests, optional backup sync). Not needed for pure local SQLite queries — Drizzle's `useLiveQuery` covers that. Start without it; add when you have a remote backend. |
| `date-fns` | ~3.x | Date manipulation | Pattern analysis requires grouping by day/week/month. date-fns is tree-shakeable and has no runtime dependency. Use over Day.js (smaller API surface) or Moment.js (deprecated, bloated). |
| `zod` | ~3.x | Runtime schema validation | Validate LLM JSON responses before writing to DB. AI outputs are untrustworthy at runtime — always validate before persisting. Also used by Vercel AI SDK for structured outputs. |
| `expo-notifications` | ships with SDK 55 | Local push notifications | Needed for optional reminder features. First-party Expo module, no external service needed for local-only notifications. |
| `expo-haptics` | ships with SDK 55 | Haptic feedback | Critical for fast-capture UX. A quick haptic confirm on log submission makes the app feel snappy and responsive — especially important for ADHD users who need immediate feedback. |
| `expo-secure-store` | ships with SDK 55 | Encrypted secrets storage | Store API keys (OpenAI, Anthropic) entered by user in settings. Never store API keys in MMKV or AsyncStorage (plaintext). |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Expo EAS Build | Cloud CI/CD for iOS and Android builds | Handles provisioning profiles, signing — no local Xcode/Android Studio required for builds. Essential for shipping without DevOps overhead. |
| Expo EAS Update | Over-the-air JS bundle updates | Push bug fixes without App Store review. Works for JS-only changes. |
| Drizzle Kit | Schema migrations and Drizzle Studio | `drizzle-kit generate` produces SQL migrations. Expo dev plugin opens Drizzle Studio in browser connected to on-device SQLite. |
| Drizzle Studio (Expo plugin) | In-device database debugging | Inspect and query live SQLite DB during development. Invaluable for debugging log/pattern data. |
| ESLint + Prettier | Code quality | Use `@expo/lint` preset — it includes React Native specific rules. |
| Maestro | E2E testing on device/simulator | Simpler than Detox for Expo projects. Test the log-capture flow as a smoke test. |

---

## Installation

```bash
# Bootstrap
npx create-expo-app@latest adhd-tracker --template blank-typescript
cd adhd-tracker

# Navigation
npx expo install expo-router

# Database
npx expo install expo-sqlite
npm install drizzle-orm
npm install -D drizzle-kit babel-plugin-inline-import

# State
npm install zustand
npx expo install react-native-mmkv

# AI layer
npm install ai @ai-sdk/react @ai-sdk/openai zod

# UI / Animation
npm install nativewind@^4.1
npm install -D tailwindcss@^3.4
npx expo install react-native-reanimated react-native-gesture-handler

# Date / Utilities
npm install date-fns

# First-party Expo modules (already available in SDK 55, install to lock version)
npx expo install expo-haptics expo-notifications expo-secure-store expo-font
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Expo SDK | Bare React Native | Only if you need a native module with no Expo equivalent. Expo now supports custom native modules via CNG — the ejection escape hatch is rarely needed. |
| Drizzle ORM | WatermelonDB | WatermelonDB has stronger built-in sync primitives and scales to 500K+ users. Choose it if sync complexity (multi-device, conflict resolution) is a v1 requirement. For single-user local-first, Drizzle + expo-sqlite is simpler and more maintainable. |
| Drizzle ORM | Prisma | Prisma does not support Expo SQLite (React Native). Do not use. |
| Zustand | Jotai | Use Jotai if state is truly independent atoms (e.g., per-log-entry edit state). For this app, state is interconnected (session, active log, filters) — Zustand's centralized model fits better. |
| Zustand | Redux Toolkit | RTK is overkill for single-user local-first. Adds boilerplate with no benefit here. |
| NativeWind v4.1 | NativeWind v5 | Use v5 when it reaches stable. It simplifies config and adds CSS animation support. Not production-ready yet. |
| Vercel AI SDK | `openai-react-native` | A lighter shim if you only need OpenAI and no streaming. Vercel AI SDK is the better long-term bet: provider-agnostic, hooks-first, actively maintained. |
| Expo Router | React Navigation (standalone) | React Navigation is the underlying engine. Use it directly only if Expo Router's file-based conventions become a constraint. In practice, Expo Router reduces boilerplate significantly. |
| date-fns | Day.js | Day.js is fine. date-fns has better TypeScript support and is more explicit. Either works. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| AsyncStorage (`@react-native-async-storage/async-storage`) | Slow (async/await JSON serialization), no encryption, not suitable for structured data | expo-sqlite (structured data), react-native-mmkv (preferences) |
| Moment.js | Deprecated, 67KB bundle, mutable API | date-fns (tree-shakeable, immutable) |
| Realm (MongoDB) | Adds MongoDB cloud dependency, complex licensing, overkill for single-user | expo-sqlite + Drizzle |
| NativeWind v3 | Incompatible with New Architecture (Fabric renderer) — will produce style glitches or crashes on SDK 52+ | NativeWind v4.1+ |
| Reanimated v2 / v3 | v4 is New Architecture only and is current; v3 is compatible but on the deprecation path | react-native-reanimated v4 |
| Class components | Incompatible with hooks ecosystem; all modern React Native libraries assume functional components | Functional components + hooks |
| Firebase Realtime DB / Firestore | Introduces hard cloud dependency, blocks local-only posture, significant ongoing cost | expo-sqlite local-first; add optional sync layer later |
| Expo Go for production testing | Expo Go has a limited module set and cannot test custom native modules or EAS build configurations | Expo Dev Client (local development build) |

---

## Stack Patterns by Variant

**If users want full local-only / self-hosted (v1 default):**
- All data in expo-sqlite (no cloud DB)
- LLM calls go to user-provided API key (stored in expo-secure-store)
- No Supabase, Firebase, or Clerk required
- Export: SQLite file export or JSON dump

**If adding optional cloud sync (post-v1):**
- Add Supabase (Postgres + Auth + Realtime) as optional sync backend
- WatermelonDB becomes worth evaluating at this point for its sync protocol
- Keep local SQLite as source of truth; cloud is a mirror
- TanStack Query handles remote state caching

**If adding on-device LLM (v2+ privacy feature):**
- Add `@callstack/react-native-ai` for MLC LLM engine
- Gate behind "local AI" settings toggle
- Model downloads via Expo Background Fetch
- Start with 1-3B model (Phi-3 mini or Llama 3.2 1B) for broad device compatibility

**If shipping to App Store in MVP:**
- EAS Build (not local Xcode builds) — handles signing, provisioning, and submission
- EAS Update for OTA JS patches
- Expo Doctor (`npx expo-doctor`) to validate config before submitting

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| expo@55.x | react-native@0.83 | Bundled together; do not upgrade React Native independently |
| react-native-reanimated@4.x | Expo SDK 52+ (New Architecture only) | v4 drops Legacy Architecture support; correct for SDK 55 |
| nativewind@4.1.x | tailwindcss@3.4.x | Do not use tailwindcss v4 with nativewind v4.1 — use v3.4 |
| drizzle-orm@~0.44.x | expo-sqlite@~15.x | Drizzle's Expo driver targets the modernized async API introduced in SDK 51+ |
| ai@4.x | Expo 52+ | Requires expo/fetch for streaming; won't stream on older Expo versions |
| react-native-mmkv@4.x | New Architecture (SDK 52+) | v4 is a Nitro Module; requires New Architecture enabled |

---

## Sources

- Expo official changelog — SDK 55 release (Feb 25, 2026): https://expo.dev/changelog — **HIGH confidence**
- Expo SDK 55 reference docs (React Native 0.83, React 19.2): https://docs.expo.dev/versions/latest/ — **HIGH confidence**
- Drizzle ORM Expo SQLite docs: https://orm.drizzle.team/docs/connect-expo-sqlite — **HIGH confidence**
- Vercel AI SDK Expo getting started: https://ai-sdk.dev/docs/getting-started/expo — **HIGH confidence**
- NativeWind v5 migration guide (confirms v4.1 stable, v5 preview): https://www.nativewind.dev/v5/guides/migrate-from-v4 — **HIGH confidence**
- Reanimated v4 migration from 3.x: https://docs.swmansion.com/react-native-reanimated/docs/guides/migration-from-3.x/ — **HIGH confidence**
- react-native-mmkv v4.3.0 (Nitro Module): https://github.com/mrousavy/react-native-mmkv — **MEDIUM confidence** (GitHub, multiple corroborating sources)
- Callstack react-native-ai (on-device LLM): https://github.com/callstackincubator/ai — **MEDIUM confidence** (active but experimental)
- PowerSync React Native local database survey: https://www.powersync.com/blog/react-native-local-database-options — **MEDIUM confidence** (verified by Drizzle official docs)
- TanStack Query React Native docs: https://tanstack.com/query/v5/docs/react/react-native — **HIGH confidence**

---
*Stack research for: ADHD self-tracking mobile app*
*Researched: 2026-03-28*
