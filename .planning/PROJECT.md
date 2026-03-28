# ADHD Tracker

## What This Is

A personal ADHD self-discovery app that helps you understand how your brain works. Log moments as they happen — what occurred, how it felt, what was going on around you — then see patterns emerge over time through AI-powered insights and explorable data. Built mobile-first for capture in the moment, with daily reflection and long-term pattern recognition.

## Core Value

Help the user understand how they operate with ADHD so they can work *with* their brain, not against it. If nothing else works, the ability to quickly log a moment and later see what patterns emerge must work.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Quick-capture logging from phone (what happened, emotional state, context)
- [ ] Daily reflection / end-of-day check-in
- [ ] AI-powered pattern recognition (reads entries, surfaces non-obvious insights)
- [ ] Statistical trend analysis (frequency, correlations, time-based patterns)
- [ ] Explorable data views (charts, filters, timelines)
- [ ] Long-term pattern reference (living document of "how I work")
- [ ] Tagging / categorization of entries (traits, quirks, behaviors)

### Out of Scope

- Social features / community — this is a personal tool first
- Medication tracking — different domain, adds complexity
- Therapist/coach sharing — may revisit, but not v1
- Gamification — this is self-discovery, not habit building
- AI/LLM pattern synthesis — deferred to v1.1 (needs real usage data first)
- "Living document" / How I Work summary — deferred to v1.1 (depends on AI layer)

## Current Milestone: v1.0 Core Self-Discovery Loop

**Goal:** Ship a working app that lets you log ADHD moments, reflect daily, and see statistical patterns emerge — without AI. Build the data foundation that makes v1.1's AI insights trustworthy.

**Target features:**
- Product definition and anti-shame design foundation
- Quick-capture moment logging (text + mood + context tags)
- Timeline/history view with search
- Privacy lock (PIN/biometric)
- Cloud sync with offline-first architecture
- Daily end-of-day reflection prompts
- Statistical trend analysis (mood, energy, tag correlations)
- Explorable data views (charts, filters, timelines)

## Context

- User was diagnosed with ADHD less than a year ago and is in active self-discovery mode
- The app is personal-first but should be architected so other users could be supported later
- Phone is the primary capture device — logging must be fast and frictionless
- This is deeply personal data — architecture should not preclude local-only or self-hosted options later
- Insights are the real value — logging is just the input mechanism

## Constraints

- **Platform**: Mobile-first (phone is primary capture device)
- **UX**: Logging must be fast — if it takes more than a few seconds to capture a moment, it won't get used
- **Architecture**: Multi-user capable eventually, but single-user is fine for v1
- **AI**: Needs LLM integration for pattern analysis beyond simple statistics

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Mobile-first approach | Phone is always with user, moments happen anywhere | — Pending |
| Dual insight layer (AI + statistical) | Statistical catches frequency/correlation, AI catches nuance/context | — Pending |
| Personal-first, multi-user later | Reduces v1 scope while keeping door open | — Pending |

---
*Last updated: 2026-03-28 after v1.0 milestone initialization*
