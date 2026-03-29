import { View, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInsights } from '@/src/hooks/useInsights';
import { AppText } from '@/src/components/ui/AppText';
import { colors } from '@/src/constants/colors';
import { TimeRangeSelector } from '@/src/components/insights/TimeRangeSelector';
import { EmptyInsightsState } from '@/src/components/insights/EmptyInsightsState';
import { MoodTrendCard } from '@/src/components/insights/MoodTrendCard';
import { TagFrequencyCard } from '@/src/components/insights/TagFrequencyCard';
import { TagClusterCard } from '@/src/components/insights/TagClusterCard';
import { CorrelationCard } from '@/src/components/insights/CorrelationCard';

/**
 * Insights tab — discovery space for patterns in your moments.
 * Shows a scrollable dashboard with time range selector and 4 widget cards
 * when the user has 7+ entries. Warm empty state for fewer entries.
 * All data from local SQLite via useInsights hook — no network calls.
 */
export default function InsightsScreen() {
  const { entryCount, stats, timeRange, setTimeRange, loading } = useInsights();

  // ─── Loading state (initial count fetch or stats loading post-gate) ──────────
  if (loading && entryCount === 0) {
    return (
      <SafeAreaView className="flex-1 bg-surface-base">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Empty state: fewer than 7 entries ───────────────────────────────────────
  if (entryCount < 7) {
    return (
      <SafeAreaView className="flex-1 bg-surface-base">
        <EmptyInsightsState count={entryCount} />
      </SafeAreaView>
    );
  }

  // ─── Stats loading after gate passed ─────────────────────────────────────────
  if (loading || stats === null) {
    return (
      <SafeAreaView className="flex-1 bg-surface-base">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Full dashboard ───────────────────────────────────────────────────────────
  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4">
          <AppText variant="heading" className="text-2xl mb-4">
            Insights
          </AppText>

          <TimeRangeSelector
            value={timeRange}
            onChange={setTimeRange}
            className="mb-4"
          />

          <MoodTrendCard data={stats.moodTrend} />
          <TagFrequencyCard data={stats.tagFreq} />
          <TagClusterCard data={stats.tagPairs} />
          <CorrelationCard data={stats.moodByHour} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
