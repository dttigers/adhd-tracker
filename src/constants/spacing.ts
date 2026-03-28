/**
 * Spacing scale — matches Tailwind's default 4px-base scale.
 * spacing[N] = N * 4 logical pixels.
 *
 * For NativeWind: prefer p-*, m-*, gap-* className utilities.
 * Use these constants only in imperative StyleSheet contexts where
 * NativeWind classes are not available (e.g., tabBarStyle, layout calculations).
 */
export const spacing = {
  0: 0,    // 0px
  1: 4,    // p-1 / m-1
  2: 8,    // p-2 / m-2
  3: 12,   // p-3 / m-3
  4: 16,   // p-4 / m-4
  5: 20,   // p-5 / m-5
  6: 24,   // p-6 / m-6
  8: 32,   // p-8 / m-8
  10: 40,  // p-10 / m-10
  12: 48,  // p-12 / m-12
  16: 64,  // p-16 / m-16
  20: 80,  // p-20 / m-20
  24: 96,  // p-24 / m-24
} as const;

export type SpacingToken = typeof spacing;
