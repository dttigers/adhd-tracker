import { View } from 'react-native';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { colors } from '../../constants/colors';

interface EmptyInsightsStateProps {
  count: number;
}

const THRESHOLD = 7;

/**
 * Warm, non-clinical empty state shown when the user has fewer than 7 entries.
 * Uses a progress indicator framed as discovery building, not a completion gap.
 * Anti-shame: no "you haven't logged enough" language, no streak counters.
 */
export function EmptyInsightsState({ count }: EmptyInsightsStateProps) {
  const remaining = THRESHOLD - count;
  const progressPercent = Math.min((count / THRESHOLD) * 100, 100);

  const bodyText =
    count === 0
      ? 'Start capturing moments and your patterns will begin to emerge.'
      : `${remaining} more ${remaining === 1 ? 'moment' : 'moments'} and your insights will appear.`;

  return (
    <View className="flex-1 items-center justify-center px-6">
      <Card className="w-full max-w-sm">
        <AppText variant="heading" className="text-xl mb-3 text-center">
          Patterns take a little time
        </AppText>
        <AppText variant="body" className="text-text-secondary mb-5 text-center">
          {bodyText}
        </AppText>

        {/* Progress bar — curiosity-framed, not completion-gap framed */}
        <View className="mb-2">
          <View className="h-2 bg-surface-overlay rounded-full overflow-hidden">
            <View
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                backgroundColor: colors.accent.primary,
                borderRadius: 9999,
              }}
            />
          </View>
          <AppText variant="caption" className="mt-2 text-center">
            {count} of {THRESHOLD} moments captured
          </AppText>
        </View>
      </Card>
    </View>
  );
}
