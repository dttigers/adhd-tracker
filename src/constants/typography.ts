/**
 * Typography tokens — mirrors tailwind.config.js theme.extend.fontFamily
 *
 * Font families map semantic names to actual Google Fonts family strings.
 * These must match the font names loaded via @expo-google-fonts packages.
 */
export const fontFamilies = {
  // Body / UI label — Nunito (warm, rounded, highly legible)
  sans: "Nunito_400Regular",
  sansMedium: "Nunito_500Medium",
  sansSemibold: "Nunito_600SemiBold",
  sansBold: "Nunito_700Bold",

  // Headings / display — DM Sans (clean, grounding, warm)
  heading: "DMSans_500Medium",
  headingBold: "DMSans_700Bold",
} as const;

/**
 * Font size scale — matches Tailwind's default 4px-base scale.
 * Values are in logical pixels for React Native StyleSheet use.
 *
 * For NativeWind: prefer text-xs, text-sm, text-base, etc. className utilities.
 * Use these constants only in imperative StyleSheet contexts.
 */
export const fontSizes = {
  xs: 12,   // text-xs
  sm: 14,   // text-sm
  base: 16, // text-base
  lg: 18,   // text-lg
  xl: 20,   // text-xl
  "2xl": 24, // text-2xl
} as const;

export type FontFamilyToken = typeof fontFamilies;
export type FontSizeToken = typeof fontSizes;
