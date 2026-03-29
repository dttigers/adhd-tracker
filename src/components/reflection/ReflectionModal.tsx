import { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  View,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DbInstance } from '@/src/db/client';
import { useReflection, ReflectionStep } from '@/src/hooks/useReflection';
import { AppText } from '@/src/components/ui/AppText';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { ReflectionQuestion } from './ReflectionQuestion';
import { TodayDrawer } from './TodayDrawer';
import { colors } from '@/src/constants/colors';

interface ReflectionModalProps {
  visible: boolean;
  onClose: () => void;
  db: DbInstance;
}

/**
 * 3-step daily reflection wizard.
 *
 * Step 0: Open-ended warm prompt + today's entries drawer
 * Step 1: Energy scale (1–5)
 * Step 2: Choice question (focus, transitions, or time)
 * Step 3: Success state — brief confirmation, then auto-close
 *
 * Skip is always available — no confirmation, no guilt language.
 */
export function ReflectionModal({ visible, onClose, db }: ReflectionModalProps) {
  const reflection = useReflection(db);
  const {
    step,
    answers,
    todaysMoments,
    loading,
    saving,
    alreadyReflected,
    openPrompt,
    scaleQuestion,
    choiceQuestion,
    setAnswer,
    next,
    save,
    skip,
    reset,
  } = reflection;

  const [showUpdatePrompt, setShowUpdatePrompt] = useState(false);
  const [saved, setSaved] = useState(false);

  // When modal opens, check if already reflected
  useEffect(() => {
    if (visible && alreadyReflected && !loading) {
      setShowUpdatePrompt(true);
    }
  }, [visible, alreadyReflected, loading]);

  // Reset state when modal closes
  useEffect(() => {
    if (!visible) {
      setShowUpdatePrompt(false);
      setSaved(false);
      reset();
    }
  }, [visible, reset]);

  const handleSkip = useCallback(() => {
    skip();
    onClose();
  }, [skip, onClose]);

  const handleSave = useCallback(async () => {
    await save();
    setSaved(true);
    // Auto-close after brief success display
    setTimeout(() => {
      onClose();
    }, 1200);
  }, [save, onClose]);

  const handleProceedUpdate = useCallback(() => {
    setShowUpdatePrompt(false);
    reset();
  }, [reset]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleSkip}
    >
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.surface.base }}
        edges={['top', 'bottom']}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 20,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(122,106,90,0.2)',
            }}
          >
            <AppText variant="label" className="text-text-muted">
              {saved ? '' : stepLabel(step)}
            </AppText>
            {/* Skip — always available, no guilt */}
            {!saved && (
              <Pressable
                onPress={handleSkip}
                accessibilityRole="button"
                accessibilityLabel="Skip reflection"
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <AppText variant="label" className="text-text-muted">
                  Skip
                </AppText>
              </Pressable>
            )}
          </View>

          {/* Body */}
          {loading ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <ActivityIndicator color={colors.accent.primary} />
            </View>
          ) : showUpdatePrompt ? (
            <AlreadyReflectedPrompt
              onProceed={handleProceedUpdate}
              onClose={onClose}
            />
          ) : saved ? (
            <SavedState />
          ) : (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ padding: 20, gap: 20 }}
              keyboardShouldPersistTaps="handled"
            >
              {/* Step 0: open prompt */}
              {step === 0 && (
                <>
                  <ReflectionQuestion
                    type="open"
                    prompt={openPrompt}
                    value={answers.q1Open}
                    onChange={(v) => setAnswer(0, v)}
                  />
                  <TodayDrawer moments={todaysMoments} />
                </>
              )}

              {/* Step 1: scale */}
              {step === 1 && (
                <ReflectionQuestion
                  type="scale"
                  prompt={scaleQuestion.prompt}
                  labels={scaleQuestion.labels}
                  value={answers.q2Scale}
                  onChange={(v) => setAnswer(1, v)}
                />
              )}

              {/* Step 2: choice */}
              {step === 2 && (
                <ReflectionQuestion
                  type="choice"
                  prompt={choiceQuestion.prompt}
                  options={choiceQuestion.options}
                  value={answers.q3Choice}
                  onChange={(v) => setAnswer(2, v)}
                />
              )}

              {/* Navigation */}
              <View style={{ gap: 12, paddingTop: 8 }}>
                {step < 2 ? (
                  <Button
                    label="Next"
                    variant="primary"
                    onPress={next}
                  />
                ) : (
                  <Button
                    label={saving ? 'Saving...' : 'Save reflection'}
                    variant="primary"
                    onPress={handleSave}
                    disabled={saving}
                  />
                )}
              </View>
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function stepLabel(step: ReflectionStep): string {
  switch (step) {
    case 0: return 'Step 1 of 3';
    case 1: return 'Step 2 of 3';
    case 2: return 'Step 3 of 3';
    default: return '';
  }
}

function AlreadyReflectedPrompt({
  onProceed,
  onClose,
}: {
  onProceed: () => void;
  onClose: () => void;
}) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 20 }}>
      <AppText variant="heading" className="text-center">
        You've already reflected today
      </AppText>
      <AppText variant="body" className="text-text-secondary text-center">
        Want to update your reflection?
      </AppText>
      <Button label="Update reflection" variant="primary" onPress={onProceed} />
      <Button label="Close" variant="ghost" onPress={onClose} />
    </View>
  );
}

function SavedState() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <AppText style={{ fontSize: 48, marginBottom: 16 }}>{'✓'}</AppText>
      <AppText variant="heading" className="text-center">
        Reflection saved
      </AppText>
      <AppText variant="body" className="text-text-secondary text-center mt-2">
        Good work checking in with yourself.
      </AppText>
    </View>
  );
}
