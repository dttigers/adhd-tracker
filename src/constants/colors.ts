/**
 * Design token colors — mirrors tailwind.config.js theme.extend.colors
 *
 * Use these in imperative style contexts where NativeWind className props
 * are not available (e.g., tabBarStyle, StatusBar, navigation options).
 * For component styling, prefer NativeWind className utilities.
 */
export const colors = {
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
  },
} as const;

export type ColorToken = typeof colors;
