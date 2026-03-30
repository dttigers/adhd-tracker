import { useRef, useState } from 'react';
import { View, Pressable, ScrollView, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { AppText } from '@/src/components/ui/AppText';
import { SelectMoment } from '@/src/db/schema';
import { MOOD_EMOJI } from '@/src/constants/moodValence';

interface TodayDrawerProps {
  moments: SelectMoment[];
}

const ANIMATION_DURATION = 260;

/**
 * Collapsible drawer showing today's logged moments as context for reflection.
 * Starts collapsed. Warm empty state if no entries.
 */
export function TodayDrawer({ moments }: TodayDrawerProps) {
  const [expanded, setExpanded] = useState(false);
  const measuredHeight = useRef(0);
  const [contentMeasured, setContentMeasured] = useState(false);
  const animatedHeight = useSharedValue(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    if (height > 0 && height !== measuredHeight.current) {
      measuredHeight.current = height;
      setContentMeasured(true);
      if (expanded) {
        animatedHeight.value = height;
      }
    }
  };

  const targetHeight = expanded ? measuredHeight.current : 0;
  animatedHeight.value = withTiming(targetHeight, {
    duration: ANIMATION_DURATION,
    easing: Easing.out(Easing.cubic),
  });

  const animatedStyle = useAnimatedStyle(() => ({
    height: animatedHeight.value,
    overflow: 'hidden',
  }));

  const count = moments.length;
  const headerLabel = count > 0
    ? `Today's entries (${count})`
    : "Today's entries";

  return (
    <View
      style={{
        borderRadius: 12,
        backgroundColor: '#2A2219', // surface.raised
        overflow: 'hidden',
      }}
    >
      {/* Drawer header toggle */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'Collapse today\'s entries' : 'Show today\'s entries'}
        accessibilityState={{ expanded }}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingVertical: 12,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <AppText
          variant="label"
          className="flex-1 text-text-secondary"
        >
          {headerLabel}
        </AppText>
        <AppText
          className="text-text-muted text-base"
          style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
        >
          {'\u2303'}
        </AppText>
      </Pressable>

      {/* Animated content */}
      <Animated.View style={animatedStyle}>
        <View
          onLayout={handleLayout}
          style={contentMeasured ? undefined : { position: 'absolute', opacity: 0 }}
        >
          {count === 0 ? (
            <View style={{ paddingHorizontal: 14, paddingBottom: 14, paddingTop: 4 }}>
              <AppText variant="muted" className="text-text-muted">
                No entries yet today — that's okay, you can still reflect.
              </AppText>
            </View>
          ) : (
            <ScrollView
              style={{ maxHeight: 220 }}
              scrollEnabled
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 12 }}
            >
              {moments.map((moment) => (
                <MomentSummaryRow key={moment.id} moment={moment} />
              ))}
            </ScrollView>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

// ─── Row component ────────────────────────────────────────────────────────────

function MomentSummaryRow({ moment }: { moment: SelectMoment }) {
  const time = formatTime(moment.createdAt);
  const preview = moment.text.length > 60
    ? moment.text.slice(0, 60) + '...'
    : moment.text;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(122,106,90,0.2)',
      }}
    >
      {moment.mood ? (
        <AppText style={{ fontSize: 16, lineHeight: 22 }}>{MOOD_EMOJI[moment.mood] ?? moment.mood}</AppText>
      ) : null}
      <View style={{ flex: 1 }}>
        <AppText variant="caption" className="text-text-secondary leading-snug">
          {preview}
        </AppText>
        <AppText variant="caption" className="text-text-muted mt-1">
          {time}
        </AppText>
      </View>
    </View>
  );
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'pm' : 'am';
  const h = hours % 12 || 12;
  const m = String(minutes).padStart(2, '0');
  return `${h}:${m} ${ampm}`;
}
