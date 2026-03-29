// ─── Notification prompt pool ─────────────────────────────────────────────────
//
// Rotating warm prompts for the daily reflection reminder.
// Rules (anti-shame): no guilt, no "you haven't", no urgency, no streak refs.

export const NOTIFICATION_PROMPTS: string[] = [
  "How did today feel? Take a moment to check in.",
  "Your journal is here whenever you're ready.",
  "What's one thing you noticed about yourself today?",
  "A quick reflection can go a long way.",
  "How was your energy today? Just a thought.",
  "Take a breath. Your journal is waiting, no rush.",
  "What went well today? Even the small things count.",
  "Ready for a quick check-in? Just a few questions.",
  "How's your brain feeling right now?",
  "End-of-day reflection — just for you.",
];

// ─── Preset reminder times ────────────────────────────────────────────────────

export interface ReminderPreset {
  label: string;
  hour: number;
  minute: number;
}

export const REMINDER_PRESETS: ReminderPreset[] = [
  { label: 'Morning', hour: 9, minute: 0 },
  { label: 'Afternoon', hour: 14, minute: 0 },
  { label: 'Evening', hour: 19, minute: 0 },
  { label: 'Before bed', hour: 21, minute: 30 },
];
