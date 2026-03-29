---
phase: 02-capture-and-privacy
plan: 04
subsystem: auth
tags: [expo-local-authentication, expo-secure-store, biometric, privacy, react-native, reanimated, appstate]

# Dependency graph
requires:
  - phase: 02-capture-and-privacy
    plan: 01
    provides: expo-local-authentication and expo-secure-store already installed; encrypted SQLite data layer
  - phase: 01-product-foundation
    provides: Project scaffold, NativeWind, Expo Router, tab navigation, TypeScript config
provides:
  - usePrivacyLock hook — biometric/PIN authentication via LocalAuthentication.authenticateAsync, SecureStore persistence, AppState background timeout
  - LockOverlay component — full-screen warm overlay with reanimated fade-in, auto-prompts on mount
  - Settings screen — Privacy section with App Lock toggle, timeout cycle picker, encryption info; About section
  - Root layout wired to show LockOverlay above all navigation when isLocked is true
affects:
  - 03-sync (lock state persists across sessions; sync should not bypass lock)
  - 04-insights (no changes needed; insights run behind lock)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Lock state management in hook (usePrivacyLock); Settings and layout consume hook without duplicating state
    - LockOverlay rendered in _layout.tsx using position absolute + zIndex 9999 so it covers tab bar and all content
    - AppState listener uses refs to avoid stale closures (lockEnabledRef, timeoutSecondsRef)
    - enableLock() guards hardware availability via hasHardwareAsync + isEnrolledAsync before persisting

key-files:
  created:
    - src/hooks/usePrivacyLock.ts
    - src/components/privacy/LockOverlay.tsx
  modified:
    - app/(tabs)/settings.tsx
    - app/_layout.tsx

key-decisions:
  - "LockOverlay rendered in _layout.tsx using a View wrapper with flex:1; overlay is position absolute with zIndex 9999 — covers tab bar and all navigators"
  - "Settings timeout picker cycles through options on tap (Pressable) rather than a modal/sheet — simpler UX, no new dependencies"
  - "Disabling lock requires authenticate() call first — prevents someone from toggling it off without biometric/PIN"
  - "Lock overlay auto-prompts on mount via useEffect so user does not need an extra tap"

patterns-established:
  - "AppState refs pattern: keep lockEnabledRef and timeoutSecondsRef in sync with state so AppState callback avoids stale closure"
  - "Privacy guard pattern: LockOverlay conditionally rendered {isLocked && <LockOverlay />} in root layout"

# Metrics
duration: 2min
completed: 2026-03-29
---

# Phase 2 Plan 04: Privacy Lock Summary

**Biometric/PIN app lock with SecureStore-persisted settings, AppState timeout re-engagement, full-screen warm overlay, and Settings toggle — complete privacy layer using expo-local-authentication**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-29T06:20:01Z
- **Completed:** 2026-03-29T06:22:05Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- Built usePrivacyLock hook with full state management: SecureStore persistence, biometric authentication via LocalAuthentication.authenticateAsync, AppState background timeout logic with ref-based stale-closure avoidance, hardware availability guard on enableLock()
- Built LockOverlay component with reanimated fade-in, auto-prompt on mount, warm anti-shame language ("Welcome back", "Your journal is waiting for you", "Try again anytime")
- Wired lock overlay into root _layout.tsx above Stack + tab bar; built full Settings screen with Privacy section (App Lock toggle, timeout cycle picker, encryption info) and About section

## Task Commits

Each task was committed atomically:

1. **Task 1: Build privacy lock hook and overlay component** - `47e1e78` (feat)
2. **Task 2: Add privacy settings to Settings tab and wire lock overlay into root layout** - `d0b2435` (feat)

**Plan metadata:** (created below)

## Files Created/Modified

- `src/hooks/usePrivacyLock.ts` — Lock state, biometric auth, AppState timeout, SecureStore persistence, enable/disable/setLockTimeout
- `src/components/privacy/LockOverlay.tsx` — Full-screen overlay, reanimated fade-in, auto-prompt on mount, warm language
- `app/(tabs)/settings.tsx` — Replaced placeholder; Privacy section (App Lock toggle, timeout cycle picker, encryption info), About section
- `app/_layout.tsx` — Added usePrivacyLock + LockOverlay rendering above navigation stack

## Decisions Made

- **LockOverlay placement:** Rendered in `_layout.tsx` inside a `View` wrapper using `StyleSheet.absoluteFillObject` + `zIndex: 9999`. This ensures it covers the tab bar and every screen — not just the content area.
- **Timeout picker UX:** Cycles through [30s, 1min, 5min, Never] on a single Pressable tap. Avoids introducing a modal, action sheet, or picker component — keeps the Settings screen simple.
- **Disabling lock requires re-auth:** Toggling the Switch OFF triggers `authenticate()` before `disableLock()`. This prevents someone from picking up an unlocked phone and disabling the lock without biometric/PIN.
- **Auto-prompt on overlay mount:** LockOverlay fires `authenticate()` in a `useEffect` on mount so the system biometric sheet appears automatically. Users don't need to tap "Tap to unlock" unless the auto-prompt is dismissed.

## Deviations from Plan

None — plan executed exactly as written. TypeScript compiled clean on both tasks with zero errors.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required. Biometric authentication uses device hardware already enrolled by the user in iOS/Android settings. Privacy lock settings are persisted in expo-secure-store (OS keychain).

**Note:** App lock biometric authentication requires a development build (expo run:ios / expo run:android). It is silently unavailable in Expo Go. Testing this feature requires a dev build.

## Next Phase Readiness

- Privacy lock is complete and decoupled — no other Phase 2 plans depend on it
- Phase 3 (Sync) can build on this foundation without changes: lock state is per-device, sync operates transparently behind the overlay
- Phase 4 (Insights) unaffected

---
*Phase: 02-capture-and-privacy*
*Completed: 2026-03-29*
