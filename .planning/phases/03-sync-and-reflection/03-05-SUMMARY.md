---
phase: 03-sync-and-reflection
plan: "05"
subsystem: ui
tags: [expo-notifications, AsyncStorage, notifications, reminders, react-native, anti-shame, welcome-back]

# Dependency graph
requires:
  - phase: 03-sync-and-reflection/03-03
    provides: Reflection hook and prompts system
  - phase: 03-sync-and-reflection/03-04
    provides: SyncProvider and useSync hook with syncEnabled flag
provides:
  - Daily reflection reminder notification service with rotating warm prompts
  - Settings Reminders section with opt-in toggle and preset/custom time picker
  - WelcomeBackCard re-engagement nudge for users returning after 5+ days
  - Reflection sync wired into outbox (syncEnabled param)
affects:
  - Phase 4 (statistical layer) — daily reminder habit builds data corpus

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Notification handler at app root (setNotificationHandler) for iOS foreground display
    - Prompt rotation via reschedule on app open (DAILY trigger repeats same content)
    - last_open_date in AsyncStorage for re-engagement detection
    - Opt-in only notifications — permissions never silently requested
    - Anti-shame copy: warm, non-judgmental, no urgency, no absence framing

key-files:
  created:
    - src/data/notification-prompts.ts
    - src/services/notifications/NotificationService.ts
    - src/components/nudge/WelcomeBackCard.tsx
  modified:
    - app/_layout.tsx
    - app/(tabs)/settings.tsx
    - app/(tabs)/index.tsx
    - src/db/queries/reflections.ts
    - src/hooks/useReflection.ts

key-decisions:
  - "NotificationService: rescheduleForRotation on app open rotates prompt (DAILY trigger repeats same body content)"
  - "Reminder off by default — explicit opt-in via Settings toggle only"
  - "WelcomeBackCard dismissed state in React state only (not persisted) — one appearance per return session"
  - "last_open_date written on every app open in _layout useEffect (not just when returning)"
  - "createReflection accepts optional syncEnabled param (default false) — same atomic dual-write pattern as moments"

patterns-established:
  - "Anti-shame copy audit: grep for missed/failed/streak/behind before commit"
  - "Notification opt-in: request permission on toggle-on, show Alert explaining why if denied"

# Metrics
duration: 3min
completed: 2026-03-29
---

# Phase 3 Plan 05: Notifications and Re-engagement Summary

**Opt-in daily reminder service with 10 rotating warm prompts, Settings time picker (preset + custom), and WelcomeBackCard after 5+ day absence — zero shame language throughout**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-29T21:53:35Z
- **Completed:** 2026-03-29T21:56:35Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments

- NotificationService with full lifecycle: request permission, schedule/cancel DAILY trigger, rotation on app open, AsyncStorage settings persistence
- Settings Reminders section: opt-in toggle (off by default), 4 preset time pills, custom HH:MM input, graceful permission denial Alert
- WelcomeBackCard: warm re-engagement after 5+ day absence using last_open_date — "Good to see you / No catching up needed"
- Reflection sync wired: createReflection now accepts syncEnabled and enqueues to outbox when true

## Task Commits

1. **Task 1: Notification service and rotating prompts** - `8db1097` (feat)
2. **Task 2: Settings reminder section and welcome-back card** - `af5cfd3` (feat)

**Plan metadata:** (upcoming docs commit)

## Files Created/Modified

- `src/data/notification-prompts.ts` - NOTIFICATION_PROMPTS pool (10 warm messages) + REMINDER_PRESETS
- `src/services/notifications/NotificationService.ts` - requestPermission, scheduleReflectionReminder, cancelReflectionReminder, rescheduleForRotation, getReminderSettings, saveReminderSettings
- `src/components/nudge/WelcomeBackCard.tsx` - Re-engagement card (5+ day absence, session-only dismiss)
- `app/_layout.tsx` - setNotificationHandler, last_open_date tracking, rescheduleForRotation on app open
- `app/(tabs)/settings.tsx` - Reminders section with toggle, preset pills, custom time input
- `app/(tabs)/index.tsx` - WelcomeBackCard rendered above SyncSuggestionCard
- `src/db/queries/reflections.ts` - createReflection gains optional syncEnabled param + outbox enqueue
- `src/hooks/useReflection.ts` - useSync import, passes syncEnabled to createReflection

## Decisions Made

- **Rotation via reschedule:** DAILY trigger repeats the same notification body, so rescheduleForRotation on app open replaces it with a new random prompt — this is the only way to achieve per-day variation without a background task.
- **WelcomeBackCard session state only:** Dismissed state lives in React useState, not AsyncStorage. This means the card can appear once per app session after a 5+ day absence — which is the correct behavior (one gentle nudge per return, not one per day indefinitely).
- **last_open_date written every open:** The date is updated on every app open in `_layout.tsx` useEffect. This means the card correctly shows on first return after an absence, then disappears on subsequent opens the same day (since the date is now recent).

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required. expo-notifications was already in package.json.

## Next Phase Readiness

- Phase 3 is now complete. All 5 plans delivered:
  - 03-01: Supabase client + FTS5 patch
  - 03-02: Sync engine + outbox
  - 03-03: Reflection flow (hook, modal, prompts)
  - 03-04: Sync UI (auth, settings, suggestion card, tab badge)
  - 03-05: Notifications + WelcomeBackCard (this plan)
- Phase 4 (statistical layer) can begin — daily reflection data will accumulate from this point
- Victory Native chart library compatibility with New Architecture should be verified before Phase 4 planning

---
*Phase: 03-sync-and-reflection*
*Completed: 2026-03-29*
