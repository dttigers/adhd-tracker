# Phase 1: Product Foundation - Context

**Gathered:** 2026-03-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish the anti-shame design rules, ADHD-specific prompt categories, shared design system (color palette, typography, spacing, components), and four-tab navigation shell. Every subsequent phase builds on this foundation. No capture, sync, or insight functionality is in scope.

</domain>

<decisions>
## Implementation Decisions

### Visual identity
- Warm & grounding mood — earth tones, soft edges, feels like a safe journal
- Dark mode only at launch — single dark theme, no light mode toggle
- Typography: Claude's discretion — pick what fits the warm & grounding mood best
- No specific app reference — build from the warm & grounding direction organically

### Anti-shame rules
- Soft guardrails approach — avoid guilt/shame language, but allow gentle nudges like "Welcome back!" after absence
- Re-engagement tone: acknowledge gently — "It's been a few days — no worries, pick up wherever you are" — normalizes the gap without ignoring it
- Rules documented as an explicit standalone UX rules file in the codebase — all future phases reference this document
- Usage frequency info allowed only in Insights tab, framed as data ("you logged X entries this week") not achievement — never on other tabs
- Banned: streak counters, "days since" counters, empty calendar grids, "you missed" copy, absence-framing language, comparative language

### ADHD prompt categories
- 6 categories: executive function, emotional regulation, hyperfocus, RSD, sensory, time blindness
- Naming: friendly labels as primary (e.g., "Getting Started", "Big Feelings"), clinical names as subtitle or tooltip
- Each category includes 2-3 example situations to help users recognize what fits where
- Icons/emoji per category: Claude's discretion — pick what fits the warm & grounding aesthetic

### Navigation & empty states
- 4 tabs: Capture, Reflect, Insights, Settings
- Tab bar style: Claude's discretion — pick what fits warm & grounding aesthetic and ADHD usability
- Empty states: Claude's discretion — pick approach that fits the warm mood
- Default landing tab: Claude's discretion — pick best default for ADHD workflow
- First-launch onboarding: yes, brief welcome — 2-3 screens (what the app does, anti-shame promise, jump in), skippable

### Claude's Discretion
- Typography choice (within warm & grounding mood)
- Category icons/emoji
- Tab bar style (icons + labels, icons only, or floating action bar)
- Empty state design approach
- Default landing tab
- Exact color palette values
- Spacing and component primitives

</decisions>

<specifics>
## Specific Ideas

- Dark mode only — user explicitly wants a dark theme, not light
- Anti-shame rules as a formal, referenceable document — not just embedded in components
- Friendly category labels with clinical names accessible (subtitle/tooltip) — approachable but accurate
- Example prompts per category — helps ADHD users self-identify patterns when they might struggle to categorize in the moment
- Brief onboarding flow that includes an anti-shame promise — sets expectations from first launch

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-product-foundation*
*Context gathered: 2026-03-28*
