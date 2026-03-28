/**
 * ADHD Prompt Categories
 *
 * Six categories that help users identify what kind of ADHD experience they're
 * having in the moment. Friendly labels are the primary UI text; clinical names
 * are available as subtitles or tooltips for users who want the clinical context.
 *
 * Each category includes 3 example situations to help users self-identify
 * patterns when categorizing feels difficult in the moment.
 *
 * Referenced by: Phase 1 CONTEXT.md — ADHD prompt categories
 * Icon set: Ionicons (@expo/vector-icons)
 */

export interface AdhdCategory {
  /** Unique identifier for this category */
  id: string;
  /** User-facing label — warm, approachable, non-clinical */
  friendlyLabel: string;
  /** Clinical/DSM terminology — shown as subtitle or tooltip */
  clinicalName: string;
  /** Short description of what this category covers */
  description: string;
  /** Exactly 3 example situations to help users recognize the pattern */
  examples: [string, string, string];
  /** Ionicons icon name for this category */
  icon: string;
  /** Emoji fallback for contexts where icons aren't available */
  emoji: string;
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
    description:
      "When the environment feels louder, brighter, or more intense than usual",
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

/**
 * Look up a category by its id.
 *
 * @param id - The category id (e.g., "executive-function")
 * @returns The matching AdhdCategory, or undefined if not found
 */
export function getCategoryById(id: string): AdhdCategory | undefined {
  return ADHD_CATEGORIES.find((category) => category.id === id);
}
