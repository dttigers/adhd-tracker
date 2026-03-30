import { View, ScrollView } from 'react-native';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { SelectMoment } from '../../db/schema';
import { getTagById } from '../../constants/tags';
import { MOOD_EMOJI } from '../../constants/moodValence';

interface TimelineEntryExpandedProps {
  moment: SelectMoment;
  onEdit: () => void;
  onDelete: () => void;
  onCollapse: () => void;
}

function formatDateTime(timestampMs: number): string {
  const date = new Date(timestampMs);
  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${dateStr} at ${displayHour}:${minutes} ${ampm}`;
}

function parseTags(tagsJson: string | null): string[] {
  if (!tagsJson) return [];
  try {
    const parsed = JSON.parse(tagsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Expanded entry view showing full text, mood, all tags, timestamps,
 * and edit/delete action buttons.
 */
export function TimelineEntryExpanded({
  moment,
  onEdit,
  onDelete,
  onCollapse,
}: TimelineEntryExpandedProps) {
  const tagIds = parseTags(moment.tags);
  const tags = tagIds.map((id) => getTagById(id)).filter(Boolean);

  return (
    <View className="mx-4 mb-2 bg-surface-raised rounded-lg overflow-hidden">
      {/* Header row with mood and collapse button */}
      <View className="flex-row items-start px-4 pt-4 pb-2">
        {moment.mood ? (
          <AppText variant="body" className="text-2xl mr-3">
            {MOOD_EMOJI[moment.mood] ?? moment.mood}
          </AppText>
        ) : null}
        <View className="flex-1">
          {/* Full text — no truncation */}
          <AppText variant="body" className="text-text-primary leading-relaxed">
            {moment.text}
          </AppText>
        </View>
        {/* Collapse chevron */}
        <Button
          label="▲"
          variant="ghost"
          onPress={onCollapse}
          className="px-2 py-1 ml-2"
        />
      </View>

      {/* Tags */}
      {tags.length > 0 && (
        <View className="flex-row flex-wrap gap-2 px-4 pb-2">
          {tags.map((tag) =>
            tag ? (
              <View
                key={tag.id}
                className="flex-row items-center bg-surface-overlay rounded-pill px-3 py-1"
              >
                <AppText variant="caption" className="mr-1">
                  {tag.emoji}
                </AppText>
                <AppText variant="caption" className="text-text-secondary">
                  {tag.label}
                </AppText>
              </View>
            ) : null
          )}
        </View>
      )}

      {/* Timestamps */}
      <View className="px-4 pb-3">
        <AppText variant="caption" className="text-text-muted">
          Captured {formatDateTime(moment.createdAt)}
        </AppText>
        {moment.updatedAt !== moment.createdAt && (
          <AppText variant="caption" className="text-text-muted mt-0.5">
            Edited {formatDateTime(moment.updatedAt)}
          </AppText>
        )}
      </View>

      {/* Actions */}
      <View className="flex-row gap-3 px-4 pb-4">
        <Button
          label="Edit"
          variant="secondary"
          onPress={onEdit}
          className="flex-1"
        />
        <Button
          label="Delete"
          variant="ghost"
          onPress={onDelete}
          className="flex-1"
        />
      </View>
    </View>
  );
}
