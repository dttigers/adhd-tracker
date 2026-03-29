export const TAG_CATEGORIES = ['location', 'activity', 'people', 'energy'] as const;
export type TagCategory = (typeof TAG_CATEGORIES)[number];

export interface Tag {
  id: string;
  label: string;
  emoji: string;
  category: TagCategory;
}

export const TAGS: Tag[] = [
  // ── Location ────────────────────────────────────────────────────────────────
  { id: 'home', label: 'Home', emoji: '🏠', category: 'location' },
  { id: 'work', label: 'Work', emoji: '💼', category: 'location' },
  { id: 'commute', label: 'Commute', emoji: '🚌', category: 'location' },
  { id: 'outdoors', label: 'Outdoors', emoji: '🌳', category: 'location' },
  { id: 'cafe', label: 'Cafe', emoji: '☕', category: 'location' },
  { id: 'store', label: 'Store', emoji: '🛒', category: 'location' },

  // ── Activity ─────────────────────────────────────────────────────────────────
  { id: 'working', label: 'Working', emoji: '💻', category: 'activity' },
  { id: 'eating', label: 'Eating', emoji: '🍽️', category: 'activity' },
  { id: 'exercising', label: 'Exercise', emoji: '🏃', category: 'activity' },
  { id: 'socializing', label: 'Socializing', emoji: '💬', category: 'activity' },
  { id: 'resting', label: 'Resting', emoji: '😴', category: 'activity' },
  { id: 'browsing', label: 'Browsing', emoji: '📱', category: 'activity' },
  { id: 'chores', label: 'Chores', emoji: '🧹', category: 'activity' },

  // ── People ────────────────────────────────────────────────────────────────────
  { id: 'alone', label: 'Alone', emoji: '🧍', category: 'people' },
  { id: 'with-partner', label: 'Partner', emoji: '💑', category: 'people' },
  { id: 'with-family', label: 'Family', emoji: '👨‍👩‍👧', category: 'people' },
  { id: 'with-friends', label: 'Friends', emoji: '👫', category: 'people' },
  { id: 'with-coworkers', label: 'Coworkers', emoji: '🤝', category: 'people' },
  { id: 'in-crowd', label: 'In crowd', emoji: '👥', category: 'people' },

  // ── Energy ────────────────────────────────────────────────────────────────────
  { id: 'energy-high', label: 'High energy', emoji: '⚡', category: 'energy' },
  { id: 'energy-medium', label: 'Medium', emoji: '🔋', category: 'energy' },
  { id: 'energy-low', label: 'Low energy', emoji: '🪫', category: 'energy' },
  { id: 'energy-crashing', label: 'Crashing', emoji: '😵', category: 'energy' },
  { id: 'energy-wired', label: 'Wired', emoji: '🌀', category: 'energy' },
];

/** Look up a tag by its ID. Returns undefined for unknown IDs. */
export function getTagById(id: string): Tag | undefined {
  return TAGS.find((t) => t.id === id);
}

/** All tags for a given category. */
export function getTagsByCategory(category: TagCategory): Tag[] {
  return TAGS.filter((t) => t.category === category);
}
