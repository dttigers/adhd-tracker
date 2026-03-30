import { Pressable, View } from 'react-native';
import { AppText } from '../ui/AppText';
import { SelectMoment } from '../../db/schema';
import { MOOD_EMOJI } from '../../constants/moodValence';

interface TimelineEntryProps {
  moment: SelectMoment;
  onPress: () => void;
  onLongPress: () => void;
}

function formatTime(timestampMs: number): string {
  const date = new Date(timestampMs);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

/**
 * Collapsed entry row: shows preview text, optional mood emoji, and time.
 * Tap to expand; long-press for context menu.
 */
export function TimelineEntry({ moment, onPress, onLongPress }: TimelineEntryProps) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={400}
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      className="mx-4 mb-2"
    >
      <View className="bg-surface-raised rounded-lg px-4 py-3">
        <View className="flex-row items-start">
          {/* Mood emoji on the left */}
          {moment.mood ? (
            <AppText variant="body" className="text-xl mr-3 mt-0.5">
              {MOOD_EMOJI[moment.mood] ?? moment.mood}
            </AppText>
          ) : null}

          {/* Text preview */}
          <View className="flex-1">
            <AppText
              variant="body"
              numberOfLines={3}
              className="text-text-primary leading-snug"
            >
              {moment.text}
            </AppText>
          </View>

          {/* Time on the right */}
          <AppText variant="caption" className="text-text-muted ml-2 mt-0.5">
            {formatTime(moment.createdAt)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}
