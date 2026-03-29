import { useState, useEffect, useCallback } from 'react';
import { getDb } from '../db/client';
import {
  createMoment as dbCreateMoment,
  getMoments as dbGetMoments,
  updateMoment as dbUpdateMoment,
  deleteMoment as dbDeleteMoment,
  searchMoments as dbSearchMoments,
} from '../db/queries/moments';
import { SelectMoment } from '../db/schema';
import { useSync } from './useSync';

const DEFAULT_LIMIT = 50;

export interface UseMomentsResult {
  moments: SelectMoment[];
  loading: boolean;
  error: Error | null;
  createMoment: (input: {
    text: string;
    mood?: string;
    tags?: string;
  }) => Promise<SelectMoment | null>;
  updateMoment: (
    id: string,
    input: { text?: string; mood?: string | null; tags?: string | null }
  ) => Promise<SelectMoment | null>;
  deleteMoment: (id: string) => Promise<void>;
  searchMoments: (query: string) => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * React hook that wraps all moment CRUD and search operations.
 *
 * On mount, loads the most recent moments (limit 50).
 * After create/update/delete, automatically refreshes the list.
 * `searchMoments` updates the list with FTS5 search results.
 * `refresh` resets to the default date-ordered view.
 */
export function useMoments(): UseMomentsResult {
  const [momentsList, setMomentsList] = useState<SelectMoment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { syncEnabled } = useSync();

  const loadMoments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const db = await getDb();
      const data = await dbGetMoments(db, { limit: DEFAULT_LIMIT });
      console.log('[useMoments] Loaded', data.length, 'moments');
      setMomentsList(data);
    } catch (err) {
      console.warn('[useMoments] loadMoments error:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load on mount
  useEffect(() => {
    loadMoments();
  }, [loadMoments]);

  const createMoment = useCallback(
    async (input: {
      text: string;
      mood?: string;
      tags?: string;
    }): Promise<SelectMoment | null> => {
      try {
        const db = await getDb();
        const created = await dbCreateMoment(db, input, syncEnabled);
        console.log('[useMoments] Created moment:', created?.id);
        await loadMoments();
        return created;
      } catch (err) {
        console.warn('[useMoments] createMoment error:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
        return null;
      }
    },
    [loadMoments, syncEnabled]
  );

  const updateMoment = useCallback(
    async (
      id: string,
      input: { text?: string; mood?: string | null; tags?: string | null }
    ): Promise<SelectMoment | null> => {
      try {
        const db = await getDb();
        const updated = await dbUpdateMoment(db, id, input, syncEnabled);
        await loadMoments();
        return updated ?? null;
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
        return null;
      }
    },
    [loadMoments, syncEnabled]
  );

  const deleteMoment = useCallback(
    async (id: string): Promise<void> => {
      try {
        const db = await getDb();
        await dbDeleteMoment(db, id, syncEnabled);
        await loadMoments();
      } catch (err) {
        setError(err instanceof Error ? err : new Error(String(err)));
      }
    },
    [loadMoments, syncEnabled]
  );

  const searchMoments = useCallback(async (query: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const db = await getDb();
      const results = await dbSearchMoments(db, query);
      setMomentsList(results);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    await loadMoments();
  }, [loadMoments]);

  return {
    moments: momentsList,
    loading,
    error,
    createMoment,
    updateMoment,
    deleteMoment,
    searchMoments,
    refresh,
  };
}
