import { useState, useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Card } from '@/src/components/ui/Card';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { AddDetailsSection } from './AddDetailsSection';
import { colors } from '@/src/constants/colors';

interface CaptureCardProps {
  onSave: (data: { text: string; mood: string | null; tags: string[] }) => void;
  saving: boolean;
}

type SaveState = 'idle' | 'saving' | 'success';

const RESET_DELAY_MS = 800;

/**
 * Main capture form card.
 * Contains greeting, text input, expandable "Add details" section,
 * and the "Log it" / success button.
 *
 * Anti-shame compliance: no pressure copy, no streak language, no judgmental text.
 */
export function CaptureCard({ onSave, saving }: CaptureCardProps) {
  const [text, setText] = useState('');
  const [mood, setMood] = useState<string | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  // Track prev saving value to detect transition from saving -> done
  const prevSavingRef = useRef(saving);

  useEffect(() => {
    const wasSaving = prevSavingRef.current;
    prevSavingRef.current = saving;

    if (wasSaving && !saving && saveState === 'saving') {
      // Save completed — show success state then reset
      setSaveState('success');
      const timer = setTimeout(() => {
        resetForm();
      }, RESET_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [saving, saveState]);

  const resetForm = () => {
    setText('');
    setMood(null);
    setSelectedTagIds([]);
    setDetailsExpanded(false);
    setSaveState('idle');
  };

  const handleSave = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSaveState('saving');
    onSave({ text: trimmed, mood, tags: selectedTagIds });
  };

  const isEmpty = text.trim().length === 0;
  const isDisabled = isEmpty || saving;

  const buttonLabel =
    saveState === 'success'
      ? 'Logged!'
      : saveState === 'saving'
      ? 'Saving...'
      : 'Log it';

  return (
    <Card className="w-full">
      {/* Warm greeting — no pressure, no judgment */}
      <AppText variant="heading" className="mb-3">
        What's happening right now?
      </AppText>

      {/* Text input — grows up to ~120px then scrolls */}
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Describe what you noticed..."
        placeholderTextColor={colors.text.muted}
        multiline
        scrollEnabled
        style={{
          minHeight: 80,
          maxHeight: 120,
          backgroundColor: colors.surface.overlay,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 10,
          color: colors.text.primary,
          fontFamily: 'Nunito_400Regular',
          fontSize: 15,
          lineHeight: 22,
          textAlignVertical: 'top',
          marginBottom: 12,
        }}
        editable={!saving}
        accessibilityLabel="Moment text"
        accessibilityHint="Describe what you noticed or how you're feeling"
      />

      {/* Expandable details (mood + tags) */}
      <AddDetailsSection
        mood={mood}
        onMoodChange={setMood}
        selectedTagIds={selectedTagIds}
        onTagsChange={setSelectedTagIds}
        expanded={detailsExpanded}
        onToggle={() => setDetailsExpanded((prev) => !prev)}
      />

      {/* Save button */}
      <Button
        label={buttonLabel}
        variant="primary"
        onPress={handleSave}
        disabled={isDisabled}
        className={`w-full mt-3 ${isDisabled && saveState === 'idle' ? 'opacity-40' : ''}`}
        accessibilityLabel={buttonLabel}
        accessibilityState={{ disabled: isDisabled }}
      />
    </Card>
  );
}
