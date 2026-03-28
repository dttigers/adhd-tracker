# Phase 1: Product Foundation - Research

**Researched:** 2026-03-28
**Domain:** Expo Router tab navigation, NativeWind design system, ADHD-focused UX, dark-only theme
**Confidence:** MEDIUM (key libraries verified via official docs; NativeWind/SDK 55 compatibility has an open question)

---

## Summary

Phase 1 establishes the design system, anti-shame UX rules, ADHD prompt category definitions, and the four-tab navigation shell. All subsequent phases build on these. The primary technologies are Expo Router (tab routing), NativeWind v4 (Tailwind-style utility classes for React Native), and `@expo-google-fonts` (warm typography).

The current stable Expo SDK is **55** (React Native 0.83.2, React 19.2). Expo Router **v5** ships with SDK 55 and is the version to target. NativeWind's current stable release is **v4.2.3** (not 4.1 as specified in requirements — use 4.2.3). There is an open question about whether NativeWind v4 is fully compatible with SDK 55's mandatory New Architecture; community examples for SDK 55 pair with NativeWind v5 (pre-release). The safest path is to start with NativeWind v4.2.3 and verify compatibility immediately during scaffold; if NativeWind v4 breaks, escalate to v5. This risk is documented in Open Questions.

The app is dark-only. The correct pattern is `userInterfaceStyle: "dark"` in app.json combined with NativeWind's default media-query dark mode strategy — no class-based toggle needed. Typography recommendation: **Nunito** (body, UI labels) + **DM Sans** (headings, tab labels) — both available via `@expo-google-fonts`, both warm and highly legible.

**Primary recommendation:** Scaffold with `create-expo-app`, configure NativeWind v4.2.3, set `userInterfaceStyle: "dark"` in app.json, implement JavaScript tabs (not native tabs) for full styling control, and build the design token system using Tailwind's `theme.extend` in `tailwind.config.js`.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| expo | ~55.0.x | SDK & build tooling | Current stable; New Architecture mandatory |
| expo-router | ~5.x | File-based tab routing | Ships with Expo 55; replaces React Navigation setup boilerplate |
| nativewind | ^4.2.3 | Tailwind utility classes in RN | Current stable v4; v5 still pre-release |
| tailwindcss | ^3.4.17 | CSS utility source for NativeWind | Peer dep for NativeWind v4 |
| react-native-reanimated | ^4.x | Animation (NativeWind peer dep) | Required by NativeWind v4.2+ |
| react-native-safe-area-context | ^5.x | Safe area insets | Required by NativeWind and navigation |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @expo-google-fonts/nunito | latest | Body / UI label font | Primary typeface throughout app |
| @expo-google-fonts/dm-sans | latest | Heading / tab label font | Display text, headers |
| expo-font | ~13.x | Font loading config plugin | Embeds fonts at build time (preferred over runtime) |
| @expo/vector-icons | ^14.x | Tab bar icons (Ionicons set) | Bundled with Expo; covers all needed icons |
| babel-preset-expo | latest | Babel preset (NativeWind peer) | Required for NativeWind Babel plugin |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| NativeWind v4.2.3 | NativeWind v5 (pre-release) | v5 uses Tailwind CSS v4 and is experimental; breaking changes still landing; not production-ready as of March 2026 |
| JavaScript tabs | Native tabs | Native tabs are platform-native but offer less styling control; dark mode theming on native tabs has known bugs on iOS (Issue #41360); JavaScript tabs recommended for full NativeWind compatibility |
| @expo/vector-icons (Ionicons) | react-native-vector-icons | @expo/vector-icons is the Expo-blessed wrapper; prefer it over raw react-native-vector-icons |
| DM Sans + Nunito | Inter | Inter is more neutral/technical; DM Sans + Nunito is warmer and friendlier for a journaling app |

**Installation:**
```bash
npx create-expo-app@latest adhd-tracker --template blank-typescript
npx expo install nativewind react-native-reanimated react-native-safe-area-context
npm install --save-dev tailwindcss@^3.4.17 prettier-plugin-tailwindcss
npx expo install expo-font @expo-google-fonts/nunito @expo-google-fonts/dm-sans
npx tailwindcss init
```

---

## Architecture Patterns

### Recommended Project Structure
```
adhd-tracker/
├── app/
│   ├── _layout.tsx          # Root layout — imports global.css, wraps with fonts
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab bar definition (Tabs + Tabs.Screen)
│   │   ├── index.tsx        # Capture tab (default landing)
│   │   ├── reflect.tsx      # Reflect tab
│   │   ├── insights.tsx     # Insights tab
│   │   └── settings.tsx     # Settings tab
│   └── onboarding/
│       └── index.tsx        # First-launch onboarding flow
├── src/
│   ├── constants/
│   │   ├── colors.ts        # Design tokens (mirrors tailwind theme)
│   │   ├── typography.ts    # Font family names, size scale
│   │   └── spacing.ts       # Spacing scale reference
│   ├── rules/
│   │   └── anti-shame.md    # Standalone anti-shame UX rules document
│   ├── data/
│   │   └── adhd-categories.ts  # ADHD prompt category definitions
│   ├── components/
│   │   └── ui/              # Shared primitives (Text, Card, Button, etc.)
│   └── hooks/
│       └── useOnboarding.ts # First-launch detection
├── assets/
│   └── fonts/               # (empty — using expo-google-fonts)
├── global.css               # Tailwind directives
├── tailwind.config.js       # NativeWind + theme tokens
├── babel.config.js
├── metro.config.js
└── nativewind-env.d.ts      # TypeScript types for NativeWind
```

### Pattern 1: Dark-Only Theme with NativeWind

**What:** Force the app to dark mode unconditionally using `userInterfaceStyle: "dark"` in app.json. NativeWind's default media-query strategy then always resolves to dark because the OS reports dark mode.

**When to use:** App is dark-only; no toggle; simpler than class-based approach.

```typescript
// app.json
{
  "expo": {
    "userInterfaceStyle": "dark"
  }
}
```

```javascript
// tailwind.config.js — no darkMode key needed (media query is the default)
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Earth-tone dark palette
        surface: {
          base: "#1A1612",     // Deepest background — dark warm brown
          raised: "#2A2219",   // Card surface
          overlay: "#362D20",  // Modal / floating surface
        },
        accent: {
          primary: "#C8956C",  // Warm terracotta — primary CTAs
          secondary: "#A07850", // Muted amber — secondary
          soft: "#E8C9A0",     // Soft cream — highlight text
        },
        text: {
          primary: "#F5EDD8",  // Warm off-white
          secondary: "#B8A898", // Muted warm grey
          muted: "#7A6A5A",    // Disabled / tertiary
        },
        status: {
          calm: "#7BAF8A",     // Soft green — positive states
          gentle: "#8FA8C8",   // Soft blue — neutral info
        }
      },
      fontFamily: {
        sans: ["Nunito_400Regular", "sans-serif"],
        "sans-medium": ["Nunito_500Medium", "sans-serif"],
        "sans-semibold": ["Nunito_600SemiBold", "sans-serif"],
        "sans-bold": ["Nunito_700Bold", "sans-serif"],
        heading: ["DMSans_500Medium", "sans-serif"],
        "heading-bold": ["DMSans_700Bold", "sans-serif"],
      },
      borderRadius: {
        soft: "12px",
        card: "16px",
        pill: "999px",
      }
    }
  },
  plugins: [],
}
```

### Pattern 2: Tab Navigation Shell (JavaScript Tabs)

**What:** Use Expo Router's JavaScript tabs (React Navigation–backed) inside `app/(tabs)/_layout.tsx`. This gives full NativeWind styling control over the tab bar.

**When to use:** Any time you need custom colors, background, or label styling — i.e., always for this app.

```typescript
// Source: https://docs.expo.dev/router/advanced/tabs/
// app/(tabs)/_layout.tsx
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const TAB_BAR_STYLE = {
  backgroundColor: "#1A1612",  // surface.base token
  borderTopColor: "#362D20",   // surface.overlay token
  borderTopWidth: 1,
  height: 64,
  paddingBottom: 8,
};

const ACTIVE_COLOR = "#C8956C";   // accent.primary
const INACTIVE_COLOR = "#7A6A5A"; // text.muted

export default function TabLayout() {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        tabBarStyle: TAB_BAR_STYLE,
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontFamily: "Nunito_600SemiBold", fontSize: 11 },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Capture",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pencil-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reflect"
        options={{
          title: "Reflect",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="journal-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: "Insights",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

### Pattern 3: Root Layout with Font Loading and CSS Import

**What:** The root `_layout.tsx` is responsible for importing global CSS (required by NativeWind) and loading fonts before rendering children. Use `expo-font` config plugin for build-time embedding, fall back to `useFonts` hook for Expo Go compatibility.

```typescript
// Source: https://docs.expo.dev/develop/user-interface/fonts/
// app/_layout.tsx
import "../global.css"; // Must be first import
import {
  useFonts,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";
import { DMSans_500Medium, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { Slot, SplashScreen } from "expo-router";
import { useEffect } from "react";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return <Slot />;
}
```

### Pattern 4: ADHD Category Data Structure

**What:** Define the six categories as a typed constant so all future phases can import and reference them without duplicating content.

```typescript
// Source: Phase 1 CONTEXT.md — category decisions are locked
// src/data/adhd-categories.ts
export interface AdhdCategory {
  id: string;
  friendlyLabel: string;
  clinicalName: string;
  description: string;
  examples: [string, string, string]; // exactly 2-3, using tuple for safety
  icon: string; // Ionicons name
  emoji: string; // fallback emoji
}

export const ADHD_CATEGORIES: AdhdCategory[] = [
  {
    id: "executive-function",
    friendlyLabel: "Getting Started",
    clinicalName: "Executive Function",
    description: "When your brain won't let you begin — or finish — a task",
    examples: [
      "Staring at a task for 20 minutes without starting",
      "Switching between tasks without completing any",
      "Forgetting what you were about to do mid-step",
    ],
    icon: "rocket-outline",
    emoji: "🚀",
  },
  {
    id: "emotional-regulation",
    friendlyLabel: "Big Feelings",
    clinicalName: "Emotional Regulation",
    description: "Emotions that arrive fast, feel huge, and are hard to manage",
    examples: [
      "Feeling suddenly overwhelmed by frustration",
      "Mood shift that came out of nowhere",
      "Crying or laughing more than the moment called for",
    ],
    icon: "heart-outline",
    emoji: "💙",
  },
  {
    id: "hyperfocus",
    friendlyLabel: "In the Zone",
    clinicalName: "Hyperfocus",
    description: "When you can't stop — even when you need to",
    examples: [
      "Lost 3 hours on something without realizing it",
      "Missed a meal or appointment while absorbed in work",
      "Couldn't pull away from a project even when tired",
    ],
    icon: "eye-outline",
    emoji: "🔍",
  },
  {
    id: "rsd",
    friendlyLabel: "Rejection Feelings",
    clinicalName: "Rejection Sensitive Dysphoria (RSD)",
    description: "Intense emotional pain from perceived rejection or criticism",
    examples: [
      "A short text reply felt like disapproval",
      "Replaying a conversation, worried you said the wrong thing",
      "Avoiding asking for something because it might get a 'no'",
    ],
    icon: "shield-outline",
    emoji: "🛡️",
  },
  {
    id: "sensory",
    friendlyLabel: "Too Much Right Now",
    clinicalName: "Sensory Sensitivity",
    description: "When the environment feels louder, brighter, or more intense than usual",
    examples: [
      "A noise in the background that you can't stop noticing",
      "Clothes or textures that feel unbearable today",
      "Overwhelmed in a crowded or loud space",
    ],
    icon: "volume-high-outline",
    emoji: "🌊",
  },
  {
    id: "time-blindness",
    friendlyLabel: "Time Stuff",
    clinicalName: "Time Blindness",
    description: "When time slips away or feels impossible to gauge",
    examples: [
      "Thought 20 minutes passed — it was 2 hours",
      "Underestimated how long something would take (again)",
      "Running late despite leaving what felt like enough time",
    ],
    icon: "time-outline",
    emoji: "⏰",
  },
];
```

### Anti-Patterns to Avoid

- **Native tabs instead of JavaScript tabs:** Native tabs have documented dark-mode bugs on iOS (NativeTabs bar becomes white in dark mode, Issue #41360). Use JavaScript tabs where NativeWind styling applies fully.
- **`darkMode: 'class'` in tailwind.config.js:** Unnecessary complexity when the app is dark-only. With `userInterfaceStyle: "dark"` in app.json, NativeWind's default media strategy always resolves to dark. Adding `darkMode: 'class'` requires manual class application on every root element.
- **Importing global.css anywhere except the root layout:** NativeWind requires the CSS import as the very first import in the root `_layout.tsx`. Importing it elsewhere causes styles to not apply.
- **Using `colorScheme.set()` at startup:** Unnecessary when `userInterfaceStyle: "dark"` is set in app.json — the OS never reports light mode to the app, so no manual override is needed.
- **Defining design tokens only in TypeScript constants (not in tailwind.config.js):** Tokens defined only in TS are not available as Tailwind utility classes. Define them in `tailwind.config.js` `theme.extend` first; mirror to TS constants for imperative use (e.g., in navigation `tabBarStyle` objects which don't accept class names).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Tailwind utility classes for React Native | Custom StyleSheet theming system | NativeWind v4.2.3 | Complex platform mapping already solved; hand-rolling creates maintenance burden |
| Font loading with splash screen hold | Manual font loading with state tracking | expo-font + SplashScreen.preventAutoHideAsync | Race conditions and flash-of-unstyled-text already handled by Expo patterns |
| Icon components | SVG icons or custom image assets | @expo/vector-icons (Ionicons) | 1,300+ icons included, already bundled with Expo |
| Tab routing | Custom tab navigator with navigation state | Expo Router `(tabs)` group | File-based routing auto-generates routes; no boilerplate navigation state |
| Dark mode detection | Custom Appearance API listeners | NativeWind media query + `userInterfaceStyle: "dark"` | App is dark-only; let app.json and NativeWind handle it |

**Key insight:** This phase is infrastructure. Every problem here is a solved platform problem — NativeWind, Expo Router, and expo-font exist precisely to eliminate the boilerplate. Custom solutions in this phase would create debt that every subsequent phase inherits.

---

## Common Pitfalls

### Pitfall 1: global.css Not First Import

**What goes wrong:** NativeWind styles silently fail to apply. Components render with no Tailwind classes active.
**Why it happens:** NativeWind's Metro transform depends on the CSS file being processed before component code. If it's imported after any component import in the root layout, transforms may not apply.
**How to avoid:** `import "../global.css"` must be the literal first line of `app/_layout.tsx`, before all other imports.
**Warning signs:** `className` attributes on View/Text components have no visible effect.

### Pitfall 2: NativeWind v4 + Expo SDK 55 Compatibility

**What goes wrong:** NativeWind styling breaks silently after project scaffold or after upgrading Expo.
**Why it happens:** SDK 55 ships with React Native 0.83 and Reanimated v4+. NativeWind v4 added Reanimated v4 compatibility in v4.2.1, but community examples for SDK 55 show NativeWind v5. Full compatibility of NativeWind v4.2.3 with SDK 55's mandatory New Architecture is not officially confirmed as of March 2026.
**How to avoid:** During project scaffold, immediately verify NativeWind is applying styles. If it fails, escalate to NativeWind v5 (pre-release). Document the resolution.
**Warning signs:** Styles applied in development but broken in production builds; or Metro transform errors during `npx expo start`.

### Pitfall 3: content Paths Miss App Files

**What goes wrong:** Tailwind utility classes used in components are purged from the build — styles work in dev (JIT) but are missing in production builds.
**Why it happens:** `tailwind.config.js` `content` array does not include all file paths where Tailwind classes are used.
**How to avoid:** Include all directories: `./app/**/*.{js,jsx,ts,tsx}` and `./src/**/*.{js,jsx,ts,tsx}`.
**Warning signs:** Classes work during `expo start` but disappear in production (`eas build`).

### Pitfall 4: Tab Bar Colors Not Applying in Dark Mode

**What goes wrong:** The tab bar background appears as default system color (white or system grey) instead of the custom dark brown.
**Why it happens:** JavaScript tabs require `tabBarStyle.backgroundColor` to be set explicitly. NativeWind classes do not apply to the native tab bar container directly — the `tabBarStyle` prop must use inline style objects with raw color values.
**How to avoid:** Always use raw color strings in `tabBarStyle`, `tabBarActiveTintColor`, etc. Mirror these values from the design token constants file.
**Warning signs:** Other screens render correctly in dark theme but the tab bar stays light.

### Pitfall 5: Anti-Shame Rules Drift

**What goes wrong:** Future phases gradually introduce shame mechanics because the rules are embedded in component code comments rather than a referenced document.
**Why it happens:** Distributed rules are invisible. Developers working on Phase 2/3/4 don't know which patterns are banned.
**How to avoid:** The anti-shame rules MUST be a standalone `src/rules/anti-shame.md` file with a canonical list of banned patterns and approved patterns. Every phase PLAN references this file.
**Warning signs:** Streak counters, "days since" counters, or "you missed" copy appearing anywhere in the codebase.

### Pitfall 6: Onboarding Flow Blocks App Access

**What goes wrong:** Users who dismiss onboarding mid-flow cannot access the main app, or onboarding re-shows on every launch.
**Why it happens:** First-launch state stored incorrectly (not persisted) or navigation guard not implemented correctly.
**How to avoid:** Use `expo-secure-store` or `AsyncStorage` to persist a `hasCompletedOnboarding` flag. Onboarding must be skippable at any screen. Use Expo Router's guarded groups or a conditional redirect in the root layout.
**Warning signs:** App shows onboarding after force-quit and reopen; or "Skip" button leads nowhere.

---

## Code Examples

### NativeWind Setup — metro.config.js

```javascript
// Source: https://www.nativewind.dev/docs/getting-started/installation
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: "./global.css" });
```

### NativeWind Setup — babel.config.js

```javascript
// Source: https://www.nativewind.dev/docs/getting-started/installation
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: ["react-native-reanimated/plugin"],
  };
};
```

### NativeWind TypeScript Declaration

```typescript
// nativewind-env.d.ts (project root)
/// <reference types="nativewind/types" />
```

### Anti-Shame UX Rules File (Template)

```markdown
<!-- src/rules/anti-shame.md -->
# Anti-Shame UX Rules

**Version:** 1.0
**Status:** Enforced — all phases must comply
**Owner:** Phase 1: Product Foundation

## Core Principle

This app treats ADHD not as a failure to be corrected but as a way of being that deserves support.
No feature, copy, or UI element may frame absence, inconsistency, or non-use as failure.

## Banned Patterns

Never implement any of the following:

| Pattern | Example | Why Banned |
|---------|---------|------------|
| Streak counters | "7-day streak!" | Implies breaks are failures |
| Days-since counters | "It's been 5 days since your last entry" | Absence-framing |
| Empty calendar grids | Calendar showing unchecked days | Visual guilt |
| "You missed" copy | "You missed 3 days this week" | Shame language |
| Absence-framing language | "Where have you been?" | Shame language |
| Comparative language | "Other users log 3x more" | Shame by comparison |
| Achievement badges tied to frequency | "Logging Legend — 30 days in a row" | Implicitly punishes gaps |

## Approved Re-Engagement Patterns

When a user returns after absence, use warm acknowledgment without emphasis on the gap:

- "Welcome back — pick up wherever you are."
- "It's been a few days — no worries, you're here now."
- "Good to see you. What's on your mind?"

## Usage Data Rules

- Usage frequency data is ONLY shown in the Insights tab.
- It is framed as neutral data: "You logged X entries this week."
- Never framed as achievement or failure.
- Never shown on Capture, Reflect, or Settings tabs.

## References

- Phase 1 CONTEXT.md — Implementation Decisions > Anti-shame rules
- REQUIREMENTS.md — FOUND-01
```

### Shared Text Component Example

```typescript
// src/components/ui/Text.tsx
// NativeWind class-based typography primitive
import { Text as RNText, TextProps } from "react-native";

type TypographyVariant = "body" | "heading" | "label" | "caption" | "muted";

const VARIANT_CLASSES: Record<TypographyVariant, string> = {
  body: "font-sans text-base text-text-primary leading-relaxed",
  heading: "font-heading-bold text-xl text-text-primary",
  label: "font-sans-semibold text-sm text-text-primary",
  caption: "font-sans text-xs text-text-secondary",
  muted: "font-sans text-sm text-text-muted",
};

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
}

export function AppText({ variant = "body", className = "", ...props }: AppTextProps) {
  return (
    <RNText
      className={`${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| React Navigation + StyleSheet theming | Expo Router file-based routing + NativeWind | Expo SDK 50+ / NativeWind v4 (2024) | Eliminates navigation boilerplate; utility classes replace StyleSheet |
| NativeWind v4.1 (requirements reference) | NativeWind v4.2.3 (actual latest stable) | October 2024 → March 2025 patch releases | v4.2.3 required for Reanimated v4 compatibility (SDK 54+) |
| Manual dark mode with useColorScheme hook | `userInterfaceStyle: "dark"` + NativeWind media queries | NativeWind v4 | Simpler, no runtime toggling needed for dark-only apps |
| useFonts hook for font loading | expo-font config plugin (build-time) | SDK 50+ | Fonts load instantly; no FOUT; recommended for production builds |
| Native tabs for tab navigation | JavaScript tabs (React Navigation) with full NativeWind styling | NativeWind v4 | Native tabs have dark-mode bugs; JS tabs allow full custom styling |

**Deprecated/outdated:**
- NativeWind v4.1 (requirements doc): Use v4.2.3 — earlier patch versions lack Reanimated v4 compatibility required by SDK 54+.
- `react-native-vector-icons` (direct): Use `@expo/vector-icons` — it is the Expo-blessed wrapper and avoids linking conflicts.
- `darkMode: 'class'` in tailwind.config.js: Unnecessary for dark-only apps; default media strategy is simpler and correct.

---

## Open Questions

1. **NativeWind v4.2.3 compatibility with Expo SDK 55**
   - What we know: SDK 55 mandates New Architecture. NativeWind v4.2.3 added Reanimated v4 support in v4.2.1. Community examples for SDK 55 use NativeWind v5 (pre-release).
   - What's unclear: Whether NativeWind v4.2.3 fully supports SDK 55's New Architecture. No official NativeWind statement confirmed as of March 2026.
   - Recommendation: During Phase 1 implementation, scaffold the project with SDK 55 + NativeWind v4.2.3 as the first task. If styles fail, upgrade to NativeWind v5 pre-release. Document the resolution in a follow-up to this research. Do NOT block planning on this — test empirically.

2. **Default landing tab: Capture vs Reflect**
   - What we know: "Claude's Discretion" in CONTEXT.md. ADHD users benefit from low-friction entry points. Capture is the primary action loop.
   - Recommendation: Default to **Capture** tab (`index.tsx`). The act of capturing a moment is the core habit; opening to Capture reduces friction for the most-used action. Reflect and Insights are secondary.

3. **Empty state approach for tabs with no data**
   - What we know: "Claude's Discretion" in CONTEXT.md. ADHD users can feel overwhelmed or shamed by blank screens.
   - Recommendation: Use **warm prompt cards** rather than empty state illustrations. Each tab's empty state should offer 1-2 gentle prompts ("What's on your mind right now?" for Capture, "You haven't reflected yet — no rush" for Reflect). Avoid visual emptiness that implies failure.

---

## Sources

### Primary (HIGH confidence)
- `https://www.nativewind.dev/docs/getting-started/installation` — NativeWind v4 installation, peer deps, config files
- `https://github.com/nativewind/nativewind/releases` — NativeWind v4.2.3 confirmed as current stable
- `https://docs.expo.dev/router/advanced/tabs/` — JavaScript tabs API: tabBarStyle, tabBarIcon, tabBarActiveTintColor
- `https://docs.expo.dev/develop/user-interface/color-themes/` — userInterfaceStyle: "dark" configuration
- `https://docs.expo.dev/develop/user-interface/fonts/` — expo-font config plugin and useFonts hook
- `https://www.nativewind.dev/docs/core-concepts/dark-mode` — colorScheme API and media vs class strategies
- `https://www.nativewind.dev/blog/announcement-nativewind-v4-1` — NativeWind 4.1 production-ready announcement (Oct 2024)
- `https://expo.dev/changelog/sdk-55` — Expo SDK 55 features and breaking changes
- `https://expo.dev/blog/upgrading-to-sdk-55` — SDK 55 upgrade guide; Old Architecture removed
- `https://docs.expo.dev/guides/icons/` — @expo/vector-icons usage

### Secondary (MEDIUM confidence)
- `https://github.com/nativewind/nativewind/discussions/1604` — Official recommended versions of Expo + NativeWind (SDK 54 confirmed; SDK 55 not addressed)
- `https://medium.com/@matthitachi/nativewind-styling-not-working-with-expo-sdk-54-54488c07c20d` — NativeWind v4.2.1 required for Reanimated v4 (SDK 54 context)
- WebSearch: DM Sans + Nunito pairing recommended for health/wellness and warm design contexts

### Tertiary (LOW confidence)
- WebSearch: NativeWind v5 used with Expo SDK 55 in community examples (single GitHub repo seen, not official NativeWind docs)
- WebSearch: iOS dark mode NativeTabs bug (Issue #41360 reference — not verified against official fix status)

---

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM — NativeWind v4.2.3 verified via GitHub releases; SDK 55 + NativeWind v4 compatibility is an open empirical question
- Architecture: HIGH — Expo Router tab patterns and NativeWind config verified via official docs
- Pitfalls: HIGH — global.css import order and content paths verified via official NativeWind docs; others are engineering first-principles
- Typography recommendations: MEDIUM — DM Sans + Nunito pairing verified against Google Fonts and community sources; not ADHD-specific research

**Research date:** 2026-03-28
**Valid until:** 2026-04-28 (NativeWind is actively releasing; check for v5 stable before then)
