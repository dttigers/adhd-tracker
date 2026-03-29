# Phase 3: Sync and Reflection - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Opt-in cloud sync that ensures data survives device loss, plus a gentle daily reflection wizard and notification system. Sync is offline-first with a persistent write queue. Reflection builds the data corpus that Phase 4 patterns depend on. Zero guilt, zero streak mechanics.

</domain>

<decisions>
## Implementation Decisions

### Sync onboarding flow
- Sync opt-in available via Settings toggle (always) + a one-time suggestion card after 7 entries
- If user dismisses the suggestion card, a quiet badge/dot appears on Settings tab hinting sync is available
- Badge is subtle and non-nagging — just a visual hint

### Sign-in method
- Claude's discretion — user deferred authentication approach (magic link, email+password, or social login)

### Sync status & feedback
- Sync status indicator lives in Settings screen only — no header icons or persistent UI elsewhere
- Three states: synced / pending / error — no pending count shown
- Errors communicated silently via icon state change in Settings — user taps to see details, no interruptions
- When sync catches up after being offline: subtle haptic tap + icon update to synced state

### Reflection experience
- 3 quick questions per reflection (no optional extras)
- Question style: mix of one open-ended warm prompt + two quick scale/choice questions
- Today's logged entries available via a collapsible drawer/panel — accessible but not forced on the user
- Reflections save offline-first, same as moment entries

### Notification & nudge tone
- Reminder scheduling: preset options (Morning / Afternoon / Evening / Before bed) + custom time picker
- Notifications off by default — explicit user opt-in required
- Daily notification uses rotating warm prompts to avoid notification blindness (varied messages each day)
- Re-engagement nudge after 5 days away: warm welcome-back tone — "Good to see you — no catching up needed." Acknowledges absence without guilt
- No streak language, no "you missed X days", no absence-framing anywhere

### Claude's Discretion
- Sign-in/authentication method for cloud sync
- Empty-day reflection handling (user has no entries but opens reflection)
- Exact rotating notification copy
- Sync conflict resolution strategy (last-write-wins vs. other)
- Write queue persistence implementation
- Supabase schema design

</decisions>

<specifics>
## Specific Ideas

- Sync suggestion card appears after 7 entries — early enough for backup value, late enough that user is invested
- Settings-only sync status keeps the main app experience clean and anxiety-free
- Haptic confirmation on sync catch-up mirrors the haptic save feedback from Phase 2 capture flow
- Reflection questions should feel like journaling, not a survey — one open prompt grounds it, two quick questions add structure
- Re-engagement nudge lowers the bar: "even a quick note counts" energy without literally saying that

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-sync-and-reflection*
*Context gathered: 2026-03-29*
