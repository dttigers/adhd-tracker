import { useState } from 'react';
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
  const { createMoment } = useMoments();
  const [saving, setSaving] = useState(false);

  const handleSave = async (data: {
    text: string;
    mood: string | null;
    tags: string[];
  }) => {
    setSaving(true);
    try {
      // Serialize tags array to JSON string for storage
      const tagsJson = data.tags.length > 0 ? JSON.stringify(data.tags) : undefined;
      const result = await createMoment({
        text: data.text,
        mood: data.mood ?? undefined,
        tags: tagsJson,
      });

      if (result) {
        // Haptic success pulse confirms the save
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      // Non-fatal: surface silently for now; toast layer added in a future plan
      console.warn('[CaptureScreen] Failed to save moment:', err);
    } finally {
      setSaving(false);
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
          <View className="flex-1 justify-center">
            <CaptureCard onSave={handleSave} saving={saving} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
