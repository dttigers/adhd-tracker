import { View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { Dimensions } from 'react-native';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';
import { colors } from '../../constants/colors';
import { getTagById } from '../../constants/tags';
import type { InsightsStats } from '../../hooks/useInsights';

type TagFreqRow = InsightsStats['tagFreq'][number];

interface TagFrequencyCardProps {
  data: TagFreqRow[];
}

/**
 * Horizontal bar chart of top tags by frequency.
 * Uses BarChart with horizontal from react-native-gifted-charts.
 * Earth-tone palette; no frequency framing as achievement or failure.
 */
export function TagFrequencyCard({ data }: TagFrequencyCardProps) {
  const chartWidth = Dimensions.get('window').width - 64;

  if (data.length === 0) {
    return (
      <Card className="mb-4">
        <AppText variant="heading" className="text-lg mb-3">
          Top tags
        </AppText>
        <AppText variant="muted" className="text-center py-4">
          No tagged moments in this range
        </AppText>
      </Card>
    );
  }

  // Limit to top 8 tags and map to gifted-charts bar data
  const top8 = data.slice(0, 8);
  const barData = top8.map((row) => {
    const tag = getTagById(row.tagId);
    const label = tag ? `${tag.emoji} ${tag.label}` : row.tagId;
    return {
      value: row.count,
      label,
      frontColor: colors.accent.primary,
      labelTextStyle: { color: colors.text.secondary, fontSize: 11 },
    };
  });

  return (
    <Card className="mb-4">
      <AppText variant="heading" className="text-lg mb-3">
        Top tags
      </AppText>
      <View style={{ overflow: 'hidden' }}>
        <BarChart
          horizontal
          data={barData}
          width={chartWidth}
          height={Math.max(barData.length * 36, 80)}
          backgroundColor={colors.surface.raised}
          xAxisColor={colors.text.muted}
          yAxisColor={colors.text.muted}
          xAxisLabelTextStyle={{ color: colors.text.muted, fontSize: 10 }}
          yAxisTextStyle={{ color: colors.text.muted, fontSize: 10 }}
          rulesColor={colors.surface.overlay}
          barBorderRadius={4}
          initialSpacing={8}
          spacing={8}
          noOfSections={4}
        />
      </View>
    </Card>
  );
}
