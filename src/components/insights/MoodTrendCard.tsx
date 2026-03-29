import { View, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';
import { colors } from '../../constants/colors';
import { MOOD_VALENCE } from '../../constants/moodValence';
import type { InsightsStats } from '../../hooks/useInsights';

type MoodTrendRow = InsightsStats['moodTrend'][number];

interface MoodTrendCardProps {
  data: MoodTrendRow[];
}

type ChartPoint = { value: number; label?: string };

/**
 * Area chart showing daily mood valence trend.
 * Uses LineChart with areaChart from react-native-gifted-charts.
 * Earth-tone palette: accent.primary line, subtle gradient fill.
 * Anti-shame: patterns described as observations, never judgments.
 */
export function MoodTrendCard({ data }: MoodTrendCardProps) {
  const chartWidth = Dimensions.get('window').width - 48;

  // ─── Compute weighted average valence per day bucket ────────────────────────
  const bucketMap = new Map<number, { totalValence: number; totalCount: number }>();

  for (const row of data) {
    if (row.mood === null) continue;
    const valence = MOOD_VALENCE[row.mood];
    if (valence === undefined) continue;

    const existing = bucketMap.get(row.dayBucket);
    if (existing) {
      existing.totalValence += valence * row.count;
      existing.totalCount += row.count;
    } else {
      bucketMap.set(row.dayBucket, {
        totalValence: valence * row.count,
        totalCount: row.count,
      });
    }
  }

  // Sort by day and build chart data
  const sortedBuckets = Array.from(bucketMap.entries()).sort(([a], [b]) => a - b);
  const chartData: ChartPoint[] = sortedBuckets.map(([bucket, { totalValence, totalCount }]) => {
    const avgValence = totalValence / totalCount;
    const date = new Date(bucket);
    const label = `${date.getMonth() + 1}/${date.getDate()}`;
    return { value: Math.round(avgValence * 10) / 10, label };
  });

  // ─── Sparse data guard ──────────────────────────────────────────────────────
  if (chartData.length < 3) {
    return (
      <Card className="mb-4">
        <AppText variant="heading" className="text-lg mb-3">
          Mood trend
        </AppText>
        <AppText variant="muted" className="text-center py-4">
          Try a wider time range to see trends
        </AppText>
      </Card>
    );
  }

  return (
    <Card className="mb-4">
      <AppText variant="heading" className="text-lg mb-3">
        Mood trend
      </AppText>
      <LineChart
        areaChart
        data={chartData}
        width={chartWidth}
        height={160}
        curved
        hideDataPoints
        color={colors.accent.primary}
        startFillColor={colors.accent.primary}
        endFillColor={colors.surface.raised}
        startOpacity={0.4}
        endOpacity={0.05}
        backgroundColor={colors.surface.raised}
        xAxisColor={colors.text.muted}
        yAxisColor={colors.text.muted}
        xAxisLabelTextStyle={{ color: colors.text.muted, fontSize: 10 }}
        yAxisTextStyle={{ color: colors.text.muted, fontSize: 10 }}
        rulesColor={colors.surface.overlay}
        maxValue={5}
        noOfSections={4}
        initialSpacing={8}
        endSpacing={8}
        thickness={2}
      />
    </Card>
  );
}
