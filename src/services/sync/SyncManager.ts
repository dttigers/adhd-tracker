import NetInfo from '@react-native-community/netinfo';
import * as Haptics from 'expo-haptics';
import { SupabaseClient } from '@supabase/supabase-js';
import { DbInstance } from '../../db/client';
import {
  getPendingItems,
  markDone,
  markRetry,
  getPendingCount,
  hasDeadItems,
} from './outbox';

type NetInfoUnsubscribe = () => void;

export class SyncManager {
  private db: DbInstance;
  private supabase: SupabaseClient;
  private netInfoUnsubscribe: NetInfoUnsubscribe | null = null;
  private intervalHandle: ReturnType<typeof setInterval> | null = null;
  private isFlushing = false;

  constructor(db: DbInstance, supabase: SupabaseClient) {
    this.db = db;
    this.supabase = supabase;
  }

  /**
   * Start the sync engine:
   * - Subscribes to NetInfo connectivity changes and flushes on reconnect.
   * - Also sets a 60-second periodic flush interval.
   */
  start(): void {
    let wasConnected = false;

    this.netInfoUnsubscribe = NetInfo.addEventListener((state) => {
      const isOnline = Boolean(state.isConnected && state.isInternetReachable);
      if (isOnline && !wasConnected) {
        // Reconnect event — flush immediately
        this.flush().catch((err) => console.warn('[SyncManager] flush error on reconnect:', err));
      }
      wasConnected = isOnline;
    });

    // Periodic flush every 60 seconds
    this.intervalHandle = setInterval(() => {
      this.flush().catch((err) => console.warn('[SyncManager] periodic flush error:', err));
    }, 60_000);

    // Initial flush on start
    this.flush().catch((err) => console.warn('[SyncManager] initial flush error:', err));
  }

  /**
   * Stop the sync engine: unsubscribe listeners, clear intervals.
   */
  stop(): void {
    if (this.netInfoUnsubscribe) {
      this.netInfoUnsubscribe();
      this.netInfoUnsubscribe = null;
    }
    if (this.intervalHandle !== null) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
  }

  /**
   * Flush all pending outbox items to Supabase.
   * Skips if already flushing (prevents concurrent runs).
   * Triggers haptic success feedback when queue drains from >0 to 0.
   */
  async flush(): Promise<void> {
    if (this.isFlushing) return;
    this.isFlushing = true;

    try {
      // Check if there's a valid auth session before attempting sync
      const sessionResult = await this.supabase.auth.getSession();
      const userId = sessionResult.data.session?.user.id;

      if (!userId) {
        // No session — nothing to sync
        return;
      }

      const pendingBefore = await getPendingCount(this.db);
      const items = await getPendingItems(this.db);

      for (const item of items) {
        try {
          if (item.op === 'upsert') {
            const payload = JSON.parse(item.payload);
            // Attach user_id to ensure RLS compliance
            payload.user_id = userId;

            const tableName = `${item.entity}s`; // 'moment' → 'moments'
            const { error } = await this.supabase
              .from(tableName)
              .upsert(payload, { onConflict: 'id' });

            if (error) {
              console.warn(`[SyncManager] upsert error for ${item.id}:`, error.message);
              await markRetry(this.db, item.id, item.attempts);
            } else {
              await markDone(this.db, item.id);
            }
          } else if (item.op === 'delete') {
            const tableName = `${item.entity}s`;
            const { error } = await this.supabase
              .from(tableName)
              .delete()
              .eq('id', item.entity_id);

            if (error) {
              console.warn(`[SyncManager] delete error for ${item.id}:`, error.message);
              await markRetry(this.db, item.id, item.attempts);
            } else {
              await markDone(this.db, item.id);
            }
          }
        } catch (itemErr) {
          console.warn(`[SyncManager] unexpected error processing item ${item.id}:`, itemErr);
          await markRetry(this.db, item.id, item.attempts);
        }
      }

      // Haptic feedback when queue fully drains
      if (pendingBefore > 0) {
        const pendingAfter = await getPendingCount(this.db);
        if (pendingAfter === 0) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
      }
    } finally {
      this.isFlushing = false;
    }
  }

  /**
   * Returns the current sync status for UI consumption.
   */
  async getStatus(): Promise<{ pendingCount: number; hasErrors: boolean }> {
    const [pendingCount, hasErrors] = await Promise.all([
      getPendingCount(this.db),
      hasDeadItems(this.db),
    ]);
    return { pendingCount, hasErrors };
  }
}

// ─── Singleton factory ────────────────────────────────────────────────────────

let _instance: SyncManager | null = null;

export function getSyncManager(db: DbInstance, supabase: SupabaseClient): SyncManager {
  if (!_instance) {
    _instance = new SyncManager(db, supabase);
  }
  return _instance;
}

/**
 * Clears the singleton (useful for testing or on sign-out).
 */
export function clearSyncManager(): void {
  if (_instance) {
    _instance.stop();
    _instance = null;
  }
}
