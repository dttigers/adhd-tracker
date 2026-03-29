import { View } from 'react-native';
import { Card } from '../ui/Card';
import { AppText } from '../ui/AppText';
import { colors } from '../../constants/colors';
import { MOOD_VALENCE, MOOD_EMOJI } from '../../constants/moodValence';
import type { InsightsStats } from '../../hooks/useInsights';

type MoodByHourRow = InsightsStats['moodByHour'][number];

interface CorrelationCardProps {
  data: MoodByHourRow[];
}

type TimeSegment = {
  key: string;
  label: string;
  hours: number[];
};

const TIME_SEGMENTS: TimeSegment[] = [
  { key: 'morning',   label: 'Morning',   hours: [6, 7, 8, 9, 10, 11] },
  { key: 'afternoon', label: 'Afternoon', hours: [12, 13, 14, 15, 16, 17] },
  { key: 'evening',   label: 'Evening',   hours: [18, 19, 20, 21, 22, 23] },
  { key: 'night',     label: 'Night',     hours: [0, 1, 2, 3, 4, 5] },
];

type SegmentResult = {
  dominantMood: string | null;
  avgValence: number | null;
  entryCount: number;
};

function computeSegment(data: MoodByHourRow[], hours: number[]): SegmentResult {
  const hourSet = new Set(hours);
  const rowsInSegment = data.filter((r) => hourSet.has(r.hour));

  if (rowsInSegment.length === 0) {
    return { dominantMood: null, avgValence: null, entryCount: 0 };
  }

  // Weighted average valence and dominant mood by weighted count
  let totalWeightedValence = 0;
  let totalCount = 0;
  const moodCounts: Record<string, number> = {};

  for (const row of rowsInSegment) {
    const valence = MOOD_VALENCE[row.mood];
    if (valence !== undefined) {
      totalWeightedValence += valence * row.count;
      totalCount += row.count;
    }
    moodCounts[row.mood] = (moodCounts[row.mood] ?? 0) + row.count;
  }

  const dominantMood =
    Object.entries(moodCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? null;

  const avgValence = totalCount > 0 ? totalWeightedValence / totalCount : null;

  return { dominantMood, avgValence, entryCount: totalCount };
}

/**
 * Mood by time-of-day breakdown.
 * Buckets hours into Morning / Afternoon / Evening / Night.
 * Shows dominant mood emoji and a subtle valence bar per segment.
 * Curious explorer voice: interesting observations, not judgments.
 */
export function CorrelationCard({ data }: CorrelationCardProps) {
  const segments = TIME_SEGMENTS.map((seg) => ({
    ...seg,
    result: computeSegment(data, seg.hours),
  }));

  const hasAnyData = segments.some((s) => s.result.entryCount > 0);

  return (
    <Card className="mb-4">
      <AppText variant="heading" className="text-lg mb-3">
        Mood by time of day
      </AppText>

      {segments.map((seg, index) => {
        const { dominantMood, avgValence, entryCount } = seg.result;
        const emoji = dominantMood ? (MOOD_EMOJI[dominantMood] ?? '—') : null;
        // Valence bar width: 0-100% mapped from 1-5 scale
        const barWidthPercent =
          avgValence !== null ? ((avgValence - 1) / 4) * 100 : 0;

        return (
          <View
            key={seg.key}
            className={`py-2.5${index < TIME_SEGMENTS.length - 1 ? ' border-b border-surface-overlay' : ''}`}
          >
            <View className="flex-row items-center mb-1.5">
              <AppText variant="label" className="w-24 text-text-secondary">
                {seg.label}
              </AppText>
              {entryCount > 0 ? (
                <>
                  <AppText variant="body" className="mr-2">
                    {emoji}
                  </AppText>
                  <AppText variant="caption" className="text-text-muted">
                    {dominantMood}
                  </AppText>
                </>
              ) : (
                <AppText variant="muted">—</AppText>
              )}
            </View>
            {entryCount > 0 && avgValence !== null && (
              <View className="ml-24">
                <View
                  className="h-1.5 bg-surface-overlay rounded-full overflow-hidden"
                  style={{ width: '100%' }}
                >
                  <View
                    style={{
                      width: `${barWidthPercent}%`,
                      height: '100%',
                      backgroundColor: colors.accent.primary,
                      borderRadius: 9999,
                    }}
                  />
                </View>
              </View>
            )}
          </View>
        );
      })}

      {hasAnyData && (
        <AppText variant="caption" className="mt-3 text-text-muted">
          Patterns across your moments — interesting to notice
        </AppText>
      )}
    </Card>
  );
}
