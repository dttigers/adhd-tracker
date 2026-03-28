# Anti-Shame UX Rules

**Version:** 1.0
**Status:** Enforced — all phases must comply
**Owner:** Phase 1: Product Foundation

---

## Core Principle

This app treats ADHD not as a failure to be corrected but as a way of being that deserves support.
No feature, copy, or UI element may frame absence, inconsistency, or non-use as failure.

ADHD brains have variable engagement — someone may use this app daily for two weeks, then return
after a month away. Both patterns are valid. The app must feel equally welcoming in both cases.

---

## Banned Patterns

Never implement any of the following:

| Pattern | Example | Why Banned |
|---------|---------|------------|
| Streak counters | "7-day streak!" | Implies breaks are failures; punishes the ADHD pattern of variable engagement |
| Days-since counters | "It's been 5 days since your last entry" | Absence-framing; surfaces the gap as a problem |
| Empty calendar grids | Calendar view showing unchecked/empty days | Visual guilt; makes absence visible and shameful |
| "You missed" copy | "You missed 3 days this week" | Direct shame language |
| Absence-framing language | "Where have you been?" / "You haven't logged in a while" | Makes the gap the focus rather than the return |
| Comparative language | "Other users log 3x more" / "Your average is below..." | Shame by comparison; irrelevant to ADHD self-understanding |
| Achievement badges tied to frequency | "Logging Legend — 30 days in a row" | Implicitly punishes any gap in the streak |
| Progress bars showing completion gaps | "You've logged 3/7 days this week" | Frames missing days as incomplete work |
| Reminder notifications with urgency language | "Don't break your streak!" / "You're falling behind" | Creates pressure; counterproductive for ADHD |

---

## Approved Re-Engagement Patterns

When a user returns after an absence (short or long), use warm acknowledgment without
emphasizing the gap:

**Preferred copy:**
- "Welcome back — pick up wherever you are."
- "It's been a few days — no worries, you're here now."
- "Good to see you. What's on your mind?"
- "You're here. That's what matters."

**Principles:**
- Acknowledge the return warmly; do not count the gap
- Make the re-entry feel low-friction and judgment-free
- Use present tense ("you're here now") rather than past tense ("you were gone")

---

## Usage Data Rules

Frequency and usage data must follow these rules strictly:

1. **Location:** Usage frequency data is ONLY shown in the Insights tab.
2. **Framing:** Always framed as neutral data — "You logged X entries this week."
   Never framed as achievement ("Great job — 5 entries!") or failure ("Only 2 entries this week").
3. **Context:** Include framing that normalizes variable data — avoid presenting a low number
   without context showing that all amounts are valid.
4. **Off-limits tabs:** NEVER show frequency/streak/usage-count data on Capture, Reflect,
   or Settings tabs.
5. **Notifications:** Any notification about usage must avoid urgency language and streak framing.

---

## Gentle Nudge Guidelines

Gentle nudges are permitted under the following conditions:

- Nudges may acknowledge that the user hasn't opened the app recently, using neutral language
- Nudges must feel like an invitation, not a reminder of failure
- Approved nudge tone: "It's been a little while — whenever you're ready, we're here."
- Banned nudge tone: "You've missed 4 days. Get back on track."

**Summary:** A gentle nudge normalizes the gap and extends an open invitation. It never
implies the user has failed or fallen behind.

---

## Implementation Checklist

Before shipping any new feature, verify:

- [ ] No streak counters or consecutive-day tracking shown to users
- [ ] No "days since" language in any UI copy
- [ ] No calendar grid views with visible empty/unchecked days
- [ ] No copy that frames absence as failure ("you missed", "you haven't", "falling behind")
- [ ] Usage frequency data only appears in the Insights tab
- [ ] Frequency data is framed neutrally ("you logged X") not as judgment
- [ ] Re-engagement flows use warm, present-focused language
- [ ] Notification copy reviewed against approved tone guidelines

---

## References

- Phase 1 CONTEXT.md — Implementation Decisions > Anti-shame rules
- REQUIREMENTS.md — FOUND-01 (Anti-shame design system as foundational requirement)
- Phase 1 RESEARCH.md — Pitfall 5: Anti-Shame Rules Drift

---

*This document is the canonical source of truth for anti-shame UX rules.*
*All future phases must reference and comply with these rules.*
*Updates require explicit review — do not modify without documenting rationale.*
