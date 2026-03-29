# Phase 4: Statistical Insights - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Surface mood trends, tag patterns, and context correlations through charts and views computed entirely from local data. Users with at least a week of entries can explore their patterns; new users see a graceful "not enough data yet" state. No network dependency, no LLM dependency.

</domain>

<decisions>
## Implementation Decisions

### Chart style & density
- Dashboard overview layout — multiple small cards/widgets visible on one screen (mood chart, top tags, quick stats)
- Chart type for mood trends: Claude's discretion — pick best chart type based on research
- Tag frequency visualization: Claude's discretion — pick what fits the earth-tone design system
- Correlation view format: Claude's discretion — pick best format per correlation type (charts, text, or combined)

### Insight framing & tone
- Voice: Curious explorer — "Interesting — mornings seem calmer for you" style; gently points out patterns as discoveries
- Whether to suggest actions vs just surface patterns: Claude's discretion — find the right balance
- Mood valence (good/bad labeling): Claude's discretion — pick appropriate approach for ADHD context
- ADHD category references in insights: Claude's discretion — use ADHD terms where natural

### Empty & growing states
- Empty state design (<7 entries): Claude's discretion — pick the right approach (progress indicator, warm placeholder, or preview)
- Gradual unlock vs all-at-once: Claude's discretion — pick what works best
- Sparse data handling per view: Claude's discretion — hide, show with caveat, or mix based on context
- First-unlock acknowledgment: Claude's discretion — pick the right level of ceremony

### Navigation & filtering
- Time range selection UX: Claude's discretion — segmented control, scrollable chips, or similar
- Chart interactivity on tap: Claude's discretion — tooltip, navigate, or static for v1
- Tag/category filtering: Claude's discretion — decide based on complexity vs value
- Scroll/navigation pattern: Claude's discretion — vertical scroll, horizontal pages, or hybrid

### Claude's Discretion
Most visual and interaction design decisions were delegated — Claude has wide latitude on chart types, navigation patterns, empty states, filtering, and interactivity. The two firm decisions are:
1. **Dashboard overview layout** — multiple widgets visible at once, not one-per-screen
2. **Curious explorer voice** — insights framed as gentle discoveries, not clinical observations or prescriptive advice

</decisions>

<specifics>
## Specific Ideas

- Dashboard should feel like a discovery space, not a medical report
- The "curious explorer" voice aligns with the app's anti-shame principle — patterns are interesting, not judgments
- Earth-tone dark palette from Phase 1 design system applies to all chart colors

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 04-statistical-insights*
*Context gathered: 2026-03-29*
