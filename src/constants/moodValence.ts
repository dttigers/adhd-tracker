/**
 * Mood valence mapping for trend chart lines.
 * Maps mood string IDs (from MoodPicker) to a 1–5 numeric scale.
 * 1 = difficult/low, 5 = positive/high
 *
 * Scale rationale:
 *   overwhelmed, sad   → 1 (most difficult)
 *   anxious, frustrated → 2 (challenging)
 *   calm, focused      → 4 (grounded/productive)
 *   happy, energized   → 5 (peak positive)
 */
export const MOOD_VALENCE: Record<string, number> = {
  overwhelmed: 1,
  sad:         1,
  anxious:     2,
  frustrated:  2,
  calm:        4,
  focused:     4,
  happy:       5,
  energized:   5,
};

/**
 * Returns the numeric valence for a mood ID, or null for unknown/null moods.
 * Used to convert mood strings into chart-friendly numeric values.
 */
export function getMoodValence(moodId: string | null): number | null {
  if (moodId === null) return null;
  const val = MOOD_VALENCE[moodId];
  return val !== undefined ? val : null;
}

/**
 * Mood emoji lookup sourced from MoodPicker.tsx MOODS array.
 * Centralised here so other modules don't need to import from a component file.
 */
export const MOOD_EMOJI: Record<string, string> = {
  calm:        '😌',
  happy:       '😊',
  anxious:     '😰',
  frustrated:  '😤',
  sad:         '😢',
  energized:   '⚡',
  overwhelmed: '🌊',
  focused:     '🎯',
};
