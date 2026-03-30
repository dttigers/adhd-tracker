# ADHD Tracker

## What This Is

A personal ADHD self-discovery app that helps you understand how your brain works. Log moments as they happen — what occurred, how it felt, what was going on around you — then see patterns emerge over time through statistical insights and explorable data views. Built mobile-first with Expo/React Native for capture in the moment, with daily reflection and local-first pattern recognition. Fully offline-capable, encrypted, and designed with anti-shame UX principles throughout.

## Core Value

Help the user understand how they operate with ADHD so they can work *with* their brain, not against it. If nothing else works, the ability to quickly log a moment and later see what patterns emerge must work.

## Requirements

### Validated

- ✓ Quick-capture logging from phone (what happened, emotional state, context) — v1.0
- ✓ Daily reflection / end-of-day check-in — v1.0
- ✓ Statistical trend analysis (frequency, correlations, time-based patterns) — v1.0
- ✓ Explorable data views (charts, filters, timelines) — v1.0
- ✓ Tagging / categorization of entries (traits, quirks, behaviors) — v1.0
- ✓ Offline-first architecture with opt-in cloud sync — v1.0
- ✓ Privacy lock (PIN/biometric) with encrypted storage — v1.0
- ✓ Anti-shame UX (no streaks, no guilt, no absence framing) — v1.0

### Active

- [ ] AI-powered pattern recognition (reads entries, surfaces non-obvious insights)
- [ ] Long-term pattern reference (living document of "how I work")
- [ ] Psychoeducation layer tied to detected patterns
- [ ] Server-side insight worker with provider-agnostic LLM abstraction

### Out of Scope

- Social features / community — this is a personal tool first
- Medication tracking — different domain, adds complexity
- Therapist/coach sharing — HIPAA implications, defer to v2+
- Gamification with failure states — shame trigger for ADHD users
- Streak mechanics / streak counters — clinically harmful, triggers shame spirals
- Task management / to-do lists — wrong product, this is self-insight not productivity
- OAuth / social login — email OTP sufficient, adds complexity
- Video/audio entries — storage/bandwidth costs, text captures the insight
- Real-time collaboration — single-user v1, multi-user later

## Context

Shipped v1.0 with 6,522 LOC TypeScript across 128 files in 2 days.
Tech stack: Expo SDK 54, React Native, NativeWind v4.2.3, Drizzle ORM, expo-sqlite (SQLCipher), Supabase, react-native-gifted-charts, date-fns.
User was diagnosed with ADHD less than a year ago and is in active self-discovery mode.
The app is personal-first but architected so other users could be supported later.
Phone is the primary capture device — logging must be fast and frictionless.
This is deeply personal data — architecture supports local-only or self-hosted options.

**Known tech debt (6 items, 0 critical):**
- Mood emoji display bug in 3 components (TimelineEntry, TimelineEntryExpanded, TodayDrawer)
- Stale closure in useReflection.save (syncEnabled missing from deps)
- 4 orphaned modules (adhd-categories.ts, queries/tags.ts, migrations.ts, spacing.ts/typography.ts)

## Constraints

- **Platform**: Mobile-first (Expo SDK 54, React Native)
- **UX**: Logging must complete in under 15 seconds — anti-shame rules enforced everywhere
- **Architecture**: Multi-user capable eventually, but single-user for now
- **AI**: Needs LLM integration for pattern analysis beyond simple statistics (v1.1 target)
- **Privacy**: All data encrypted at rest, sync opt-in only

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Mobile-first with Expo SDK 54 | Phone is always with user; SDK 54 for Expo Go compatibility | ✓ Good — fast iteration, single codebase |
| Anti-shame UX as foundational rule | ADHD users abandon apps that trigger guilt/shame | ✓ Good — zero violations across all phases |
| Offline-first with opt-in sync | Personal data must work without network; sync is bonus | ✓ Good — full app works offline, sync gates clean |
| SQLCipher encryption + FTS5 search | Privacy requirement + fast search on encrypted DB | ✓ Good — search works, encryption transparent |
| Drizzle ORM with raw SQL for FTS5 | Drizzle doesn't model virtual tables; hybrid approach | ⚠️ Revisit — consider FTS5 helper abstraction |
| Tags as JSON string in SQLite | Simple serialization, flexible schema | ✓ Good — works well for current scale |
| NativeWind v4.2.3 for styling | Tailwind-style utilities, good DX | ✓ Good — consistent design system |
| Date-seeded reflection prompts | Same prompt all day, rotates daily; reduces decision fatigue | ✓ Good — natural variation without overwhelm |
| Curious explorer voice in insights | Patterns described neutrally ("interesting", "tends to") | ✓ Good — aligns with anti-shame core value |
| Dual insight layer (AI + statistical) | Statistical catches frequency/correlation, AI catches nuance | — Pending (AI layer in v1.1) |

---
*Last updated: 2026-03-29 after v1.0 milestone*
