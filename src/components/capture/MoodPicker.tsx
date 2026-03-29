import { ScrollView, Pressable, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';

interface Mood {
  id: string;
  emoji: string;
  label: string;
}

const MOODS: Mood[] = [
  { id: 'calm', emoji: '😌', label: 'Calm' },
  { id: 'happy', emoji: '😊', label: 'Happy' },
  { id: 'anxious', emoji: '😰', label: 'Anxious' },
  { id: 'frustrated', emoji: '😤', label: 'Frustrated' },
  { id: 'sad', emoji: '😢', label: 'Sad' },
  { id: 'energized', emoji: '⚡', label: 'Energized' },
  { id: 'overwhelmed', emoji: '🌊', label: 'Overwhelmed' },
  { id: 'focused', emoji: '🎯', label: 'Focused' },
];

interface MoodPickerProps {
  selectedMood: string | null;
  onMoodChange: (mood: string | null) => void;
}

/**
 * Horizontal row of mood emojis with single-select toggle.
 * Tapping a selected mood deselects it.
 */
export function MoodPicker({ selectedMood, onMoodChange }: MoodPickerProps) {
  const handlePress = (moodId: string) => {
    onMoodChange(selectedMood === moodId ? null : moodId);
  };

  return (
    <View>
      <AppText variant="label" className="text-text-secondary mb-2">
        How are you feeling?
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {MOODS.map((mood) => {
          const isSelected = selectedMood === mood.id;
          return (
            <Pressable
              key={mood.id}
              onPress={() => handlePress(mood.id)}
              className={`items-center justify-center rounded-soft px-3 py-2 ${
                isSelected ? 'bg-accent-primary' : 'bg-surface-base'
              }`}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              accessibilityLabel={`${mood.label} mood${isSelected ? ', selected' : ''}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <AppText style={{ fontSize: 28 }}>{mood.emoji}</AppText>
              <AppText
                variant="caption"
                className={isSelected ? 'text-surface-base' : 'text-text-muted'}
              >
                {mood.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
