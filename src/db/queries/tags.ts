import { TAGS, Tag } from '../../constants/tags';

/**
 * Parse a JSON-stringified tag-ID array stored in the moments.tags column
 * and map each ID to its Tag definition.
 *
 * Returns an empty array for null/undefined/invalid JSON.
 */
export function getTagsForMoment(tagsJson: string | null | undefined): Tag[] {
  if (!tagsJson) return [];
  try {
    const ids: unknown = JSON.parse(tagsJson);
    if (!Array.isArray(ids)) return [];
    return (ids as string[])
      .map((id) => TAGS.find((t) => t.id === id))
      .filter((t): t is Tag => t !== undefined);
  } catch {
    return [];
  }
}

/**
 * Serialise an array of tag IDs for storage in the moments.tags column.
 */
export function serializeTags(tagIds: string[]): string {
  return JSON.stringify(tagIds);
}
