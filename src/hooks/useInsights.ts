import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDb } from '../db/client';
import {
  getTotalMomentCount,
  getMoodTrend,
  getTagFrequency,
  getTagCoOccurrence,
  getMoodByHour,
  timeRangeToTimestamp,
} from '../db/queries/insights';

export type { TimeRange } from '../db/queries/insights';

// ─── Types ────────────────────────────────────────────────────────────────────

type MoodTrendRow = {
  dayBucket: number;
  mood: string | null;
  count: number;
};

type TagFreqRow = {
  tagId: string;
  count: number;
};

type TagPairRow = {
  tagA: string;
  tagB: string;
  count: number;
};

type MoodByHourRow = {
  hour: number;
  mood: string;
  count: number;
};

export interface InsightsStats {
  moodTrend: MoodTrendRow[];
  tagFreq: TagFreqRow[];
  tagPairs: TagPairRow[];
  moodByHour: MoodByHourRow[];
}

export interface UseInsightsResult {
  entryCount: number;
  stats: InsightsStats | null;
  timeRange: import('../db/queries/insights').TimeRange;
  setTimeRange: (range: import('../db/queries/insights').TimeRange) => void;
  loading: boolean;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Manages time range state and executes all aggregation queries for the
 * Insights tab. All widget cards receive computed data as props from this hook —
 * no widget runs its own queries.
 *
 * Pattern:
 *   - First effect: runs on mount, fetches total moment count for the <7 gate.
 *   - Second effect: runs when timeRange or entryCount changes; skips if < 7 entries.
 *   - useFocusEffect: refreshes entryCount on tab focus (matching reflect.tsx pattern).
 */
export function useInsights(): UseInsightsResult {
  const [entryCount, setEntryCount] = useState(0);
  const [timeRange, setTimeRange] = useState<import('../db/queries/insights').TimeRange>('week');
  const [stats, setStats] = useState<InsightsStats | null>(null);
  const [loading, setLoading] = useState(true);

  // ─── Entry count (mount + focus refresh) ────────────────────────────────────

  const loadEntryCount = useCallback(async () => {
    try {
      const db = await getDb();
      const n = await getTotalMomentCount(db);
      setEntryCount(n);
    } catch (err) {
      console.warn('[useInsights] loadEntryCount error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntryCount();
  }, [loadEntryCount]);

  // Refresh entryCount on tab focus — matching the useFocusEffect pattern in reflect.tsx
  useFocusEffect(
    useCallback(() => {
      loadEntryCount();
    }, [loadEntryCount])
  );

  // ─── Aggregation queries (re-run when timeRange or entryCount changes) ───────

  useEffect(() => {
    // Gate: do not load stats until we have enough entries
    if (entryCount < 7) return;

    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const db = await getDb();
        const since = timeRangeToTimestamp(timeRange);

        const [moodTrend, tagFreq, tagPairs, moodByHour] = await Promise.all([
          getMoodTrend(db, since),
          getTagFrequency(db, since),
          getTagCoOccurrence(db, since),
          getMoodByHour(db, since),
        ]);

        if (!cancelled) {
          setStats({ moodTrend, tagFreq, tagPairs, moodByHour });
        }
      } catch (err) {
        console.warn('[useInsights] stats load error:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [timeRange, entryCount]);

  return { entryCount, stats, timeRange, setTimeRange, loading };
}
