# Phase 2: Capture and Privacy - Context

**Gathered:** 2026-03-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the offline-first moment logging loop: capture form with text/mood/tags, scrollable timeline with search, edit/delete, and privacy lock with biometric + PIN. All data stored locally in encrypted SQLite. No cloud sync (Phase 3), no insights (Phase 4).

</domain>

<decisions>
## Implementation Decisions

### Capture flow
- Card-style prompt greeting ("What's happening right now?") with text field below it
- Mood and tags hidden behind an expandable "Add details" section — keeps the form minimal by default
- After save: haptic pulse confirms, form resets after ~1 second — stays on Capture tab ready for another entry

### Timeline presentation
- Entries grouped by day with section headers ("Today", "Yesterday", "March 25")
- Visual clustering within days when multiple entries are close together (morning vs evening)
- Preview density: 2-3 lines of text with mood emoji and time visible; tap to expand full entry and tags

### Entry actions
- Long press context menu for Edit and Delete — no swipe gestures

### Search
- Claude's Discretion: search bar placement (sticky vs pull-to-reveal) — pick what fits the design system

### Mood picker
- Curated horizontal row of 5-8 mood emojis — one tap to select, tap again to deselect
- Single selection (one mood per entry)

### Context tags
- Chip buttons organized by category (location, activity, people, energy level)
- Each category as its own row of tappable chips
- Claude's Discretion: whether to allow custom tags or predefined only — consider impact on Phase 4 insights data quality

### ADHD categories
- The six ADHD prompt categories (executive function, emotional regulation, hyperfocus, RSD, sensory, time blindness) stay separate from user-facing tags
- Used in background for insights — user doesn't interact with them during capture

### Privacy lock
- Minimal overlay with auth prompt — quick to dismiss, low friction
- Biometric (Face ID / fingerprint) as primary, PIN as fallback
- Claude's Discretion: lock trigger timing (every launch vs timeout), privacy toggle placement (Settings only vs onboarding + Settings)

### Claude's Discretion
- Save button design and interaction pattern
- Search bar placement
- Custom tags vs predefined only
- Lock timeout duration and configuration
- Privacy toggle placement
- Loading states and error handling
- Exact spacing, animation timing

</decisions>

<specifics>
## Specific Ideas

- The capture form should feel like a low-friction journal entry — card-style warmth, not a clinical form
- "Add details" expandable keeps the 15-second promise by not overwhelming with options upfront
- Time clustering in the timeline should make it easy to see patterns in when entries happen without requiring the insights phase

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-capture-and-privacy*
*Context gathered: 2026-03-28*
