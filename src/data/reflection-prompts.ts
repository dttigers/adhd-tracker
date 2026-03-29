/**
 * ADHD-specific reflection prompt pools.
 *
 * Anti-shame rules: no guilt, no failure framing, no "should have" language,
 * no streak tracking, no "missed" or "failed" framing.
 * All prompts are warm, curious, and non-judgmental.
 */

// Open-ended warm prompts (Q1 — one is chosen per day, seeded by date)
export const OPEN_PROMPTS = [
  "What's something that stood out about today?",
  "How are you feeling right now, in this moment?",
  "What's one thing you noticed about how your brain worked today?",
  "If you could describe today in one sentence, what would it be?",
  "What surprised you about yourself today?",
  "What felt easy today? What felt hard?",
  "What would you want to remember about today?",
];

// Scale question (Q2 — always the same, 1–5)
export const SCALE_QUESTION = {
  prompt: "How would you rate your energy today?",
  labels: ["Drained", "Low", "Okay", "Good", "Energized"],
};

// Choice question (Q3 — one is chosen per day, seeded by date)
export const CHOICE_QUESTIONS = [
  {
    prompt: "What best describes your focus today?",
    options: ["Scattered", "Drifting", "Steady", "Hyperfocused", "Mixed"],
  },
  {
    prompt: "How did transitions between tasks feel?",
    options: ["Stuck", "Sluggish", "Smooth", "Varied"],
  },
  {
    prompt: "What was your relationship with time today?",
    options: ["Lost track", "Fought it", "Flowed with it", "Didn't notice"],
  },
];

export type ChoiceQuestion = (typeof CHOICE_QUESTIONS)[number];
