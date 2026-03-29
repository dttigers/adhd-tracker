import { View, TextInput, Pressable, ScrollView } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { colors } from '@/src/constants/colors';

interface ReflectionQuestionProps {
  type: 'open' | 'scale' | 'choice';
  prompt: string;
  options?: string[];
  labels?: string[];
  value: string | number | null;
  onChange: (value: string | number | null) => void;
}

/**
 * Renders a single reflection question step.
 *
 * - open: multi-line TextInput with warm placeholder
 * - scale: row of 5 tappable circles (1–5) with labels
 * - choice: column of pill-shaped options, single-select
 */
export function ReflectionQuestion({
  type,
  prompt,
  options,
  labels,
  value,
  onChange,
}: ReflectionQuestionProps) {
  return (
    <View className="gap-5">
      {/* Prompt text */}
      <AppText variant="heading" className="text-text-primary leading-snug">
        {prompt}
      </AppText>

      {/* Open-ended text input */}
      {type === 'open' && (
        <TextInput
          value={value as string}
          onChangeText={(text) => onChange(text)}
          placeholder="Take your time..."
          placeholderTextColor={colors.text.muted}
          multiline
          scrollEnabled
          style={{
            minHeight: 120,
            maxHeight: 200,
            backgroundColor: colors.surface.overlay,
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 12,
            color: colors.text.primary,
            fontFamily: 'Nunito_400Regular',
            fontSize: 15,
            lineHeight: 22,
            textAlignVertical: 'top',
          }}
          accessibilityLabel="Open reflection answer"
        />
      )}

      {/* Scale question — 5 circles */}
      {type === 'scale' && (
        <View>
          <View className="flex-row justify-between gap-2">
            {(labels ?? ['1', '2', '3', '4', '5']).map((label, index) => {
              const scaleValue = index + 1;
              const selected = value === scaleValue;
              return (
                <Pressable
                  key={scaleValue}
                  onPress={() => onChange(scaleValue)}
                  accessibilityRole="radio"
                  accessibilityLabel={label}
                  accessibilityState={{ selected }}
                  style={({ pressed }) => ({
                    flex: 1,
                    alignItems: 'center',
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: selected
                        ? colors.accent.primary
                        : colors.surface.overlay,
                      borderWidth: selected ? 0 : 1,
                      borderColor: colors.text.muted,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <AppText
                      className={
                        selected
                          ? 'font-sans-semibold text-surface-base text-base'
                          : 'font-sans text-text-secondary text-base'
                      }
                    >
                      {scaleValue}
                    </AppText>
                  </View>
                  <AppText variant="caption" className="text-center text-text-muted">
                    {label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {/* Choice question — pill options */}
      {type === 'choice' && (
        <View className="gap-3">
          {(options ?? []).map((option) => {
            const selected = value === option;
            return (
              <Pressable
                key={option}
                onPress={() => onChange(selected ? null : option)}
                accessibilityRole="radio"
                accessibilityLabel={option}
                accessibilityState={{ selected }}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.75 : 1,
                  backgroundColor: selected
                    ? colors.accent.primary
                    : colors.surface.overlay,
                  borderRadius: 32,
                  paddingVertical: 14,
                  paddingHorizontal: 20,
                  borderWidth: selected ? 0 : 1,
                  borderColor: colors.text.muted,
                  alignItems: 'center',
                })}
              >
                <AppText
                  className={
                    selected
                      ? 'font-sans-semibold text-surface-base text-base'
                      : 'font-sans text-text-primary text-base'
                  }
                >
                  {option}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
