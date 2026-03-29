import { View } from 'react-native';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';
import { getTagById } from '../../constants/tags';
import type { InsightsStats } from '../../hooks/useInsights';

type TagPairRow = InsightsStats['tagPairs'][number];

interface TagClusterCardProps {
  data: TagPairRow[];
}

/**
 * Tag co-occurrence display — shows which tag pairs appear together most often.
 * Displayed as a list of rows with count badges (no chart needed).
 * Curious explorer voice: patterns are interesting observations, not scores.
 */
export function TagClusterCard({ data }: TagClusterCardProps) {
  if (data.length === 0) {
    return (
      <Card className="mb-4">
        <AppText variant="heading" className="text-lg mb-3">
          Tags that appear together
        </AppText>
        <AppText variant="muted" className="text-center py-4">
          Add multiple tags to moments to see patterns
        </AppText>
      </Card>
    );
  }

  return (
    <Card className="mb-4">
      <AppText variant="heading" className="text-lg mb-3">
        Tags that appear together
      </AppText>
      {data.map((pair, index) => {
        const tagA = getTagById(pair.tagA);
        const tagB = getTagById(pair.tagB);
        const labelA = tagA ? `${tagA.emoji} ${tagA.label}` : pair.tagA;
        const labelB = tagB ? `${tagB.emoji} ${tagB.label}` : pair.tagB;

        return (
          <View
            key={`${pair.tagA}-${pair.tagB}`}
            className={`flex-row items-center justify-between py-2${
              index < data.length - 1 ? ' border-b border-surface-overlay' : ''
            }`}
          >
            <AppText variant="body" className="flex-1 text-text-primary">
              {labelA}
              <AppText variant="body" className="text-text-muted">
                {' + '}
              </AppText>
              {labelB}
            </AppText>
            <View className="ml-3 bg-surface-overlay rounded-full px-2 py-0.5">
              <AppText variant="caption">
                {pair.count}x
              </AppText>
            </View>
          </View>
        );
      })}
    </Card>
  );
}
