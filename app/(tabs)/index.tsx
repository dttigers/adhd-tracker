import {
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { CaptureCard } from '@/src/components/capture/CaptureCard';
import { useMoments } from '@/src/hooks/useMoments';
import { SyncSuggestionCard } from '@/src/components/sync/SyncSuggestionCard';
import { WelcomeBackCard } from '@/src/components/nudge/WelcomeBackCard';

/**
 * Capture tab — primary user interaction surface.
 *
 * Flow: User types text -> optionally expands "Add details" for mood/tags
 * -> taps "Log it" -> haptic success pulse -> button shows "Logged!" briefly
 * -> form resets -> ready for next entry.
 *
 * All under 15 seconds for the default (text-only) path.
 */
export default function CaptureScreen() {
  const { moments, createMoment } = useMoments();
  const momentCount = moments.length;

  const handleSave = async (data: {
    text: string;
    mood: string | null;
    tags: string[];
  }): Promise<boolean> => {
    try {
      const tagsJson = data.tags.length > 0 ? JSON.stringify(data.tags) : undefined;
      const result = await createMoment({
        text: data.text,
        mood: data.mood ?? undefined,
        tags: tagsJson,
      });

      if (result) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return true;
      }
      return false;
    } catch (err) {
      console.warn('[CaptureScreen] Failed to save moment:', err);
      return false;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, padding: 16 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Welcome back card — shown after 5+ day absence, warm and guilt-free */}
          <WelcomeBackCard />

          {/* Sync suggestion — appears once after 7 entries if sync not set up */}
          <SyncSuggestionCard momentCount={momentCount} />

          <View className="flex-1 justify-center">
            <CaptureCard onSave={handleSave} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
