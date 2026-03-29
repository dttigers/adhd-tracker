import { useRef, useState } from 'react';
import { View, Pressable, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { AppText } from '@/src/components/ui/AppText';
import { MoodPicker } from './MoodPicker';
import { TagChips } from './TagChips';

interface AddDetailsSectionProps {
  mood: string | null;
  onMoodChange: (mood: string | null) => void;
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
  expanded: boolean;
  onToggle: () => void;
}

const ANIMATION_DURATION = 280;

/**
 * Collapsible "Add details" section with animated height.
 * Contains MoodPicker (single-select) and TagChips (multi-select).
 * Uses react-native-reanimated for smooth height transition.
 */
export function AddDetailsSection({
  mood,
  onMoodChange,
  selectedTagIds,
  onTagsChange,
  expanded,
  onToggle,
}: AddDetailsSectionProps) {
  const measuredHeight = useRef(0);
  const [contentMeasured, setContentMeasured] = useState(false);
  const animatedHeight = useSharedValue(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    if (height > 0 && height !== measuredHeight.current) {
      measuredHeight.current = height;
      setContentMeasured(true);
      // If already expanded, snap to the new measured height
      if (expanded) {
        animatedHeight.value = height;
      }
    }
  };

  // Drive animation when expanded state changes
  const targetHeight = expanded ? measuredHeight.current : 0;
  animatedHeight.value = withTiming(targetHeight, {
    duration: ANIMATION_DURATION,
    easing: Easing.out(Easing.cubic),
  });

  const animatedStyle = useAnimatedStyle(() => ({
    height: animatedHeight.value,
    overflow: 'hidden',
  }));

  const hasDetails =
    mood !== null || selectedTagIds.length > 0;

  return (
    <View>
      {/* Toggle row */}
      <Pressable
        onPress={onToggle}
        className="flex-row items-center py-2"
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Collapse details' : 'Add details'}
        accessibilityState={{ expanded }}
      >
        <AppText
          variant="label"
          className={`flex-1 ${hasDetails ? 'text-accent-primary' : 'text-text-muted'}`}
        >
          {expanded ? 'Hide details' : hasDetails ? 'Edit details' : 'Add details'}
        </AppText>
        {/* Chevron using unicode — no external icon library needed */}
        <AppText
          className={`text-base ${hasDetails ? 'text-accent-primary' : 'text-text-muted'}`}
          style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
        >
          {'\u2303'}
        </AppText>
      </Pressable>

      {/* Animated container */}
      <Animated.View style={animatedStyle}>
        {/* Inner view measured for height; rendered off-screen until measured */}
        <View
          onLayout={handleLayout}
          style={contentMeasured ? undefined : { position: 'absolute', opacity: 0 }}
        >
          <View className="gap-4 pt-1 pb-2">
            <MoodPicker selectedMood={mood} onMoodChange={onMoodChange} />
            <TagChips
              selectedTagIds={selectedTagIds}
              onTagsChange={onTagsChange}
            />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
