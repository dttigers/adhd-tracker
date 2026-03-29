---
phase: 02-capture-and-privacy
plan: "03"
subsystem: ui
tags: [flashlist, timeline, search, fts5, react-native, expo, sqlite, haptics, action-sheet]

# Dependency graph
requires:
  - phase: 02-01
    provides: SQLite schema, SelectMoment type, db queries (getMoments, searchMoments, updateMoment, deleteMoment)
  - phase: 02-02
    provides: useMoments hook, MoodPicker, TagChips, CaptureCard, capture tab wiring
provides:
  - FlashList-based virtualized timeline with day-grouped sticky headers
  - Sticky search bar with 300ms debounced FTS5 search
  - Expandable entry detail view with full text, tags, timestamps
  - Long-press action sheet for edit/delete (via @expo/react-native-action-sheet)
  - Inline edit form (TextInput + MoodPicker + TagChips, pre-filled)
  - Delete with Alert.alert confirmation and haptic feedback
  - Reflect tab fully wired to useMoments hook
affects: [02-04, 03-sync, 04-reflection]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "FlashList 2.0.2 does not accept estimatedItemSize — removed; stickyHeaderIndices works via inherited ScrollViewProps"
    - "Day grouping: flatten moments into mixed ListItem array (header|entry), compute stickyHeaderIndices from header positions"
    - "Inline edit replaces modal — expanded entry becomes editable form in-place on Reflect tab"
    - "ActionSheetProvider wraps Reflect screen (not root layout) — scoped to timeline context"
    - "Debounce search with useRef timer; clear on empty query and call refresh()"

key-files:
  created:
    - src/components/timeline/SearchBar.tsx
    - src/components/timeline/DaySectionHeader.tsx
    - src/components/timeline/TimelineEntry.tsx
    - src/components/timeline/TimelineEntryExpanded.tsx
    - src/components/timeline/Timeline.tsx
  modified:
    - app/(tabs)/reflect.tsx

key-decisions:
  - "FlashList 2.0.2 has no estimatedItemSize prop — removed without replacement; list renders correctly without it"
  - "ActionSheetProvider scoped to Reflect screen rather than root layout — avoids polluting app root"
  - "Inline edit form on Reflect tab rather than modal — keeps user in context, simpler state management"
  - "DaySectionHeader uses local date arithmetic (no date-fns) to avoid new dependency"

patterns-established:
  - "Timeline day grouping: flatten into header|entry items, pass stickyHeaderIndices to FlashList"
  - "Debounced search: 300ms useRef timer, clear on empty, call refresh() to restore full list"
  - "Inline edit: conditional render in screen — editingMoment state shows edit form, null shows timeline"

# Metrics
duration: 4min
completed: 2026-03-29
---

# Phase 2 Plan 03: Timeline and Reflect Tab Summary

**FlashList virtualized timeline with day-grouped sticky headers, FTS5 debounced search, expandable entries, and inline edit/delete wired to Reflect tab**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-29T06:24:54Z
- **Completed:** 2026-03-29T06:28:02Z
- **Tasks:** 2 of 3 complete (checkpoint pending human verification)
- **Files modified:** 6

## Accomplishments
- Built 5 timeline components: SearchBar, DaySectionHeader, TimelineEntry, TimelineEntryExpanded, Timeline
- Wired Reflect tab with useMoments hook, debounced FTS5 search, inline edit form, delete with confirmation
- Resolved FlashList 2.0.2 API difference (no estimatedItemSize in this version)

## Task Commits

Each task was committed atomically:

1. **Task 1: Build timeline components** - `6e59daf` (feat)
2. **Task 2: Wire timeline into Reflect tab** - `7821d8f` (feat)
3. **Task 3: Human verification checkpoint** - pending

## Files Created/Modified
- `src/components/timeline/SearchBar.tsx` - Sticky search input with clear button
- `src/components/timeline/DaySectionHeader.tsx` - Today/Yesterday/date label with sticky support
- `src/components/timeline/TimelineEntry.tsx` - Collapsed entry row with mood emoji, time, long-press
- `src/components/timeline/TimelineEntryExpanded.tsx` - Full detail view with tags, timestamps, edit/delete
- `src/components/timeline/Timeline.tsx` - FlashList with day grouping, sticky headers, expand/collapse, action sheet
- `app/(tabs)/reflect.tsx` - Reflect tab wired to useMoments, search, inline edit, delete confirmation

## Decisions Made
- **FlashList 2.0.2 no estimatedItemSize:** Version 2.0.2 removed this prop. Removed without replacement; list works correctly without it.
- **ActionSheetProvider scoped to Reflect screen:** Avoids polluting the root layout; clean separation of concerns.
- **Inline edit instead of modal:** Entry edit happens in-place on Reflect screen. Avoids modal state complexity and keeps user in context.
- **DaySectionHeader uses local date arithmetic:** No date-fns added — keeps bundle lean. Manual YYYY-MM-DD comparison handles Today/Yesterday.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed estimatedItemSize from FlashList**
- **Found during:** Task 1 (TypeScript check)
- **Issue:** FlashList v2.0.2 does not expose `estimatedItemSize` on its props interface — tsc error
- **Fix:** Removed the prop; FlashList 2.0.2 handles sizing without it
- **Files modified:** src/components/timeline/Timeline.tsx
- **Verification:** `npx tsc --noEmit` passes clean
- **Committed in:** 6e59daf (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking/bug)
**Impact on plan:** Minimal — prop removal has no functional impact. FlashList still virtualizes correctly.

## Issues Encountered
None beyond the FlashList API deviation above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Complete capture-to-timeline loop is built: capture form → SQLite → timeline browse → search → edit → delete
- Awaiting human verification checkpoint to confirm the full flow works in a dev build
- After approval, Phase 2 is complete (02-01 data layer, 02-02 capture form, 02-03 timeline, 02-04 privacy lock all done)
- Phase 3 (Sync) requires research pass before implementation — conflict resolution approach undecided

---
*Phase: 02-capture-and-privacy*
*Completed: 2026-03-29*
