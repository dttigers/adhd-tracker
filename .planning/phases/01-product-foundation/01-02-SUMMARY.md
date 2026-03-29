---
phase: 01-product-foundation
plan: "02"
subsystem: ui
tags: [expo-router, tabs, navigation, onboarding, nativewind, components, adhd, async-storage]

# Dependency graph
requires:
  - phase: 01-product-foundation/plan-01
    provides: NativeWind design system, color constants, ADHD categories, anti-shame rules
provides:
  - Four-tab navigation shell (Capture, Reflect, Insights, Settings)
  - UI component primitives (AppText, Card, Button)
  - Warm empty states on all tabs with anti-shame compliant copy
  - Skippable 3-screen onboarding flow with anti-shame promise
  - First-launch detection via AsyncStorage persistence
affects:
  - all subsequent phases (tab screens receive feature content, UI primitives reused)

# Tech tracking
tech-stack:
  added:
    - "@react-native-async-storage/async-storage@2.2.0"
    - "@expo/ngrok@^4.1.0 (devDependency)"
  patterns:
    - Onboarding rendered as inline component gated by root layout (not Expo Router route)
    - Single useOnboarding hook instance in root layout prevents state sync issues
    - Tab screens use AppText + Card components for consistent typography and layout
    - Button component with primary/secondary/ghost variants using Pressable

key-files:
  created:
    - src/hooks/useOnboarding.ts
    - src/components/ui/AppText.tsx
    - src/components/ui/Card.tsx
    - src/components/ui/Button.tsx
    - src/components/onboarding/OnboardingFlow.tsx
  modified:
    - app/_layout.tsx (root layout with onboarding gate, font loading)
    - app/(tabs)/_layout.tsx (tab bar with earth-tone styling)
    - app/(tabs)/index.tsx (Capture tab warm empty state)
    - app/(tabs)/reflect.tsx (Reflect tab warm empty state)
    - app/(tabs)/insights.tsx (Insights tab warm empty state)
    - app/(tabs)/settings.tsx (Settings placeholder)
    - package.json (SDK 54 downgrade, async-storage, ngrok)

key-decisions:
  - "Onboarding as inline component: moved from Expo Router route to src/components to avoid routing race conditions and state sync issues between multiple useOnboarding hook instances"
  - "SDK 54 downgrade: Expo SDK 55 Expo Go is only available via TestFlight; SDK 54 is the current stable App Store version"
  - "AppText variant system: body, heading, label, caption, muted — maps to NativeWind classes"
  - "Button variants: primary (accent-primary, pill), secondary (surface-overlay, soft), ghost (transparent)"

patterns-established:
  - "Onboarding gated in root _layout.tsx — renders OnboardingFlow inline when !hasCompleted, Stack when hasCompleted"
  - "UI primitives accept className prop for composition with NativeWind"
  - "Tab screens use SafeAreaView + centered Card for empty states"
  - "No shame language permitted in any UI copy — verified via grep"

# Metrics
duration: 12min
completed: 2026-03-28
---

# Phase 1 Plan 02: Tab Navigation, UI Primitives, and Onboarding Summary

**Four-tab navigation shell with warm empty states, AppText/Card/Button primitives, and 3-screen skippable onboarding with anti-shame promise**

## Performance

- **Duration:** 12 min (including checkpoint verification and orchestrator fixes)
- **Started:** 2026-03-28T19:52:00Z
- **Completed:** 2026-03-28T20:45:00Z
- **Tasks:** 2 auto + 1 checkpoint (human-verify)
- **Files modified:** 13 created/modified

## Accomplishments

- Four-tab navigation shell (Capture, Reflect, Insights, Settings) with dark earth-tone tab bar, Ionicons, and warm terracotta active tint
- Warm empty states on all tabs — no blank screens, no shame language
- UI component primitives: AppText (5 variants), Card (surface-raised container), Button (primary/secondary/ghost)
- 3-screen skippable onboarding flow with anti-shame promise, dot indicators, and AsyncStorage persistence
- Human-verified on physical device via Expo Go

## Task Commits

Each task was committed atomically:

1. **Task 1: Root layout, tab navigation, warm empty states** - `5eb6695` (feat)
2. **Task 2: UI component primitives and onboarding flow** - `f43c743` (feat)
3. **Orchestrator corrections: SDK downgrade + onboarding fix** - `c0e620e` (fix)

**Plan metadata:** (bundled with phase completion commit)

## Files Created/Modified

- `src/hooks/useOnboarding.ts` - AsyncStorage-backed first-launch detection hook
- `src/components/ui/AppText.tsx` - Typography primitive with 5 variants (body, heading, label, caption, muted)
- `src/components/ui/Card.tsx` - Card container with surface.raised background and rounded corners
- `src/components/ui/Button.tsx` - Pressable button with primary/secondary/ghost variants
- `src/components/onboarding/OnboardingFlow.tsx` - 3-screen onboarding: Welcome, Our Promise, Ready to Start
- `app/_layout.tsx` - Root layout with font loading, onboarding gate, Stack navigator
- `app/(tabs)/_layout.tsx` - Tab bar with 4 tabs, earth-tone colors from constants
- `app/(tabs)/index.tsx` - Capture tab with warm empty state card
- `app/(tabs)/reflect.tsx` - Reflect tab with warm empty state
- `app/(tabs)/insights.tsx` - Insights tab with warm empty state
- `app/(tabs)/settings.tsx` - Settings placeholder with version

## Decisions Made

- **Onboarding as inline component:** Originally implemented as an Expo Router route (`app/onboarding/index.tsx`). This caused state sync issues — the `useOnboarding` hook ran as separate instances in the root layout and onboarding screen, so `completeOnboarding()` in one didn't update `hasCompleted` in the other. Moved to `src/components/onboarding/OnboardingFlow.tsx` as a plain React component rendered inline by the root layout. Single hook instance controls everything.
- **SDK 54 downgrade:** Expo SDK 55's Expo Go app is only available via TestFlight beta, not the iOS App Store. Downgraded to SDK 54 (stable) for device testing compatibility. Used `npx expo install --fix` to resolve all sub-package versions.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] SDK 55 incompatible with Expo Go App Store version**
- **Found during:** Checkpoint verification
- **Issue:** Expo Go on iOS App Store only supports SDK 54; SDK 55 requires TestFlight beta
- **Fix:** Downgraded all Expo packages from SDK 55 to SDK 54 stable
- **Files modified:** package.json, package-lock.json
- **Verification:** App loads in Expo Go on physical device
- **Committed in:** c0e620e

**2. [Rule 1 - Bug Fix] Onboarding routing race condition**
- **Found during:** Checkpoint verification (skip button non-functional, 3 tabs instead of 4)
- **Issue:** Expo Router `<Redirect>` and `router.replace()` had race conditions with the onboarding state; leftover template `modal.tsx` interfered with tab discovery
- **Fix:** Moved onboarding from Expo Router route to inline component; removed template files
- **Files modified:** app/_layout.tsx, app/onboarding/index.tsx (deleted), src/components/onboarding/OnboardingFlow.tsx (created), app/modal.tsx (deleted), app/+html.tsx (deleted)
- **Verification:** Skip button works, all 4 tabs visible, onboarding persists after force quit
- **Committed in:** c0e620e

---

**Total deviations:** 2 auto-fixed (2 blocking)
**Impact on plan:** Both fixes were essential for app functionality. No scope creep.

## Issues Encountered

- `create-expo-app` rejected project directory due to existing `.planning/` — resolved by scaffolding in /tmp and rsync (Plan 01)
- SDK 55 canary versions installed by `create-expo-app` — all sub-packages had canary suffixes, required manual version pinning
- Onboarding as Expo Router route caused multiple `useOnboarding` hook instances with unsynchronized state

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All four tab screens ready to receive feature content (Phase 2: Capture form, timeline)
- UI primitives (AppText, Card, Button) available for reuse across all phases
- Anti-shame rules document ready for reference by all subsequent phases
- ADHD categories data available for import in capture form
- NativeWind design system verified working on physical device

---
*Phase: 01-product-foundation*
*Completed: 2026-03-28*
