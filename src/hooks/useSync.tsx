import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../services/supabase';
import { getDb } from '../db/client';
import { SyncManager } from '../services/sync/SyncManager';

// ─── Types ────────────────────────────────────────────────────────────────────

export type SyncStatus = 'synced' | 'pending' | 'error' | 'disabled';

export type SyncContextValue = {
  status: SyncStatus;
  syncEnabled: boolean;
  enableSync: () => Promise<void>;
  disableSync: () => Promise<void>;
  triggerSync: () => void;
};

const SYNC_ENABLED_KEY = 'sync_enabled';
const STATUS_POLL_INTERVAL = 5_000; // 5 seconds

// ─── Context ──────────────────────────────────────────────────────────────────

const SyncContext = createContext<SyncContextValue>({
  status: 'disabled',
  syncEnabled: false,
  enableSync: async () => {},
  disableSync: async () => {},
  triggerSync: () => {},
});

// ─── Provider ─────────────────────────────────────────────────────────────────

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [status, setStatus] = useState<SyncStatus>('disabled');
  const managerRef = useRef<SyncManager | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  function stopPolling() {
    if (pollRef.current !== null) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  async function startManager() {
    const db = await getDb();
    const session = await supabase.auth.getSession();
    const isAuthenticated = Boolean(session.data.session?.user.id);

    if (!isAuthenticated) {
      setStatus('disabled');
      return;
    }

    const manager = new SyncManager(db, supabase);
    managerRef.current = manager;
    manager.start();

    // Immediately update status
    const { pendingCount, hasErrors } = await manager.getStatus();
    setStatus(deriveStatus(pendingCount, hasErrors));

    // Poll every 5 seconds
    stopPolling();
    pollRef.current = setInterval(async () => {
      if (!managerRef.current) return;
      try {
        const { pendingCount: pc, hasErrors: he } = await managerRef.current.getStatus();
        setStatus(deriveStatus(pc, he));
      } catch {
        // Ignore polling errors
      }
    }, STATUS_POLL_INTERVAL);
  }

  function stopManager() {
    stopPolling();
    if (managerRef.current) {
      managerRef.current.stop();
      managerRef.current = null;
    }
    setStatus('disabled');
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  useEffect(() => {
    // Load persisted sync preference on mount
    (async () => {
      const stored = await SecureStore.getItemAsync(SYNC_ENABLED_KEY);
      const enabled = stored === 'true';
      setSyncEnabled(enabled);

      if (enabled) {
        await startManager();
      }
    })();

    return () => {
      stopManager();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Actions ───────────────────────────────────────────────────────────────

  async function enableSync() {
    await SecureStore.setItemAsync(SYNC_ENABLED_KEY, 'true');
    setSyncEnabled(true);
    await startManager();
  }

  async function disableSync() {
    await SecureStore.setItemAsync(SYNC_ENABLED_KEY, 'false');
    setSyncEnabled(false);
    stopManager();
  }

  function triggerSync() {
    managerRef.current?.flush().catch((err) =>
      console.warn('[useSync] manual trigger error:', err)
    );
  }

  // ── Value ─────────────────────────────────────────────────────────────────

  const value: SyncContextValue = {
    status,
    syncEnabled,
    enableSync,
    disableSync,
    triggerSync,
  };

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useSync(): SyncContextValue {
  return useContext(SyncContext);
}

// ─── Utility ──────────────────────────────────────────────────────────────────

function deriveStatus(pendingCount: number, hasErrors: boolean): SyncStatus {
  if (hasErrors) return 'error';
  if (pendingCount > 0) return 'pending';
  return 'synced';
}
