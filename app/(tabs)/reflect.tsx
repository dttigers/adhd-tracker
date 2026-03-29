import { useState, useRef, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Timeline } from '@/src/components/timeline/Timeline';
import { SearchBar } from '@/src/components/timeline/SearchBar';
import { MoodPicker } from '@/src/components/capture/MoodPicker';
import { TagChips } from '@/src/components/capture/TagChips';
import { ReflectionModal } from '@/src/components/reflection/ReflectionModal';
import { useMoments } from '@/src/hooks/useMoments';
import { SelectMoment } from '@/src/db/schema';
import { colors } from '@/src/constants/colors';
import { getDb } from '@/src/db/client';

const DEBOUNCE_MS = 300;

export default function ReflectScreen() {
  const { moments, loading, searchMoments, refresh, updateMoment, deleteMoment } =
    useMoments();

  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Refresh moments whenever the Reflect tab gains focus (e.g. after creating on Capture tab)
  useFocusEffect(
    useCallback(() => {
      if (!isSearching) {
        refresh();
      }
    }, [refresh, isSearching])
  );

  // Reflection modal state
  const [showReflection, setShowReflection] = useState(false);
  const [db, setDb] = useState<import('@/src/db/client').DbInstance | null>(null);

  // Load db instance once for reflection modal
  useFocusEffect(
    useCallback(() => {
      getDb().then(setDb).catch((err) => {
        console.warn('[ReflectScreen] Failed to load db:', err);
      });
    }, [])
  );

  // Edit state
  const [editingMoment, setEditingMoment] = useState<SelectMoment | null>(null);
  const [editText, setEditText] = useState('');
  const [editMood, setEditMood] = useState<string | null>(null);
  const [editTagIds, setEditTagIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const handleQueryChange = useCallback(
    (q: string) => {
      setQuery(q);

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (q.trim().length === 0) {
        setIsSearching(false);
        refresh();
        return;
      }

      debounceRef.current = setTimeout(async () => {
        setIsSearching(true);
        await searchMoments(q.trim());
      }, DEBOUNCE_MS);
    },
    [searchMoments, refresh]
  );

  const handleClearSearch = useCallback(() => {
    setQuery('');
    setIsSearching(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    refresh();
  }, [refresh]);

  const handleEdit = useCallback((moment: SelectMoment) => {
    // Parse tags from JSON
    let tagIds: string[] = [];
    if (moment.tags) {
      try {
        const parsed = JSON.parse(moment.tags);
        if (Array.isArray(parsed)) tagIds = parsed;
      } catch {
        tagIds = [];
      }
    }

    setEditingMoment(moment);
    setEditText(moment.text);
    setEditMood(moment.mood ?? null);
    setEditTagIds(tagIds);
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editingMoment) return;
    const trimmed = editText.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      await updateMoment(editingMoment.id, {
        text: trimmed,
        mood: editMood,
        tags: editTagIds.length > 0 ? JSON.stringify(editTagIds) : null,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setEditingMoment(null);
      // Restore search or full view
      if (isSearching && query.trim().length > 0) {
        await searchMoments(query.trim());
      } else {
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }, [
    editingMoment,
    editText,
    editMood,
    editTagIds,
    updateMoment,
    isSearching,
    query,
    searchMoments,
    refresh,
  ]);

  const handleCancelEdit = useCallback(() => {
    setEditingMoment(null);
  }, []);

  const handleDelete = useCallback(
    (moment: SelectMoment) => {
      Alert.alert(
        'Delete this moment?',
        "This can't be undone.",
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              await deleteMoment(moment.id);
              await Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Warning
              );
              // Restore search or full view
              if (isSearching && query.trim().length > 0) {
                await searchMoments(query.trim());
              } else {
                await refresh();
              }
            },
          },
        ],
        { cancelable: true }
      );
    },
    [deleteMoment, isSearching, query, searchMoments, refresh]
  );

  return (
    <ActionSheetProvider>
      <SafeAreaView className="flex-1 bg-surface-base">
        {/* Reflection modal */}
        {db && (
          <ReflectionModal
            visible={showReflection}
            onClose={() => setShowReflection(false)}
            db={db}
          />
        )}

        {/* Edit modal — inline overlay */}
        {editingMoment ? (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1"
          >
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ padding: 16 }}
              keyboardShouldPersistTaps="handled"
            >
              <AppText variant="heading" className="mb-4">
                Edit your moment
              </AppText>

              <TextInput
                value={editText}
                onChangeText={setEditText}
                placeholder="What were you noticing?"
                placeholderTextColor={colors.text.muted}
                multiline
                scrollEnabled
                autoFocus
                style={{
                  minHeight: 100,
                  maxHeight: 160,
                  backgroundColor: colors.surface.overlay,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  color: colors.text.primary,
                  fontFamily: 'Nunito_400Regular',
                  fontSize: 15,
                  lineHeight: 22,
                  textAlignVertical: 'top',
                  marginBottom: 16,
                }}
                editable={!saving}
                accessibilityLabel="Edit moment text"
              />

              <View className="mb-4">
                <MoodPicker selectedMood={editMood} onMoodChange={setEditMood} />
              </View>

              <View className="mb-6">
                <TagChips selectedTagIds={editTagIds} onTagsChange={setEditTagIds} />
              </View>

              <View className="flex-row gap-3">
                <Button
                  label="Cancel"
                  variant="ghost"
                  onPress={handleCancelEdit}
                  className="flex-1"
                  disabled={saving}
                />
                <Button
                  label={saving ? 'Saving...' : 'Save changes'}
                  variant="primary"
                  onPress={handleSaveEdit}
                  className="flex-1"
                  disabled={saving || editText.trim().length === 0}
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        ) : (
          <>
            {/* Daily reflection entry point */}
            <Pressable
              onPress={() => setShowReflection(true)}
              accessibilityRole="button"
              accessibilityLabel="Open daily reflection"
              style={({ pressed }) => ({
                opacity: pressed ? 0.8 : 1,
                marginHorizontal: 16,
                marginTop: 12,
                marginBottom: 4,
                backgroundColor: colors.surface.raised,
                borderRadius: 16,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              })}
            >
              <View style={{ flex: 1 }}>
                <AppText
                  variant="label"
                  className="text-accent-primary"
                  style={{ marginBottom: 2 }}
                >
                  How was your day?
                </AppText>
                <AppText variant="caption" className="text-text-muted">
                  A few quick questions — takes 2 minutes
                </AppText>
              </View>
              <AppText style={{ fontSize: 20 }}>{'›'}</AppText>
            </Pressable>

            {/* Search bar pinned at top */}
            <SearchBar
              query={query}
              onQueryChange={handleQueryChange}
              onClear={handleClearSearch}
            />

            {/* Timeline fills remaining space */}
            <View className="flex-1">
              <Timeline
                moments={moments}
                onEdit={handleEdit}
                onDelete={handleDelete}
                loading={loading}
                isSearching={isSearching}
              />
            </View>
          </>
        )}
      </SafeAreaView>
    </ActionSheetProvider>
  );
}
