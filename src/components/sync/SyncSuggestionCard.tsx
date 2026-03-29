import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useSync } from '../../hooks/useSync';

// ─── Constants ────────────────────────────────────────────────────────────────

export const SYNC_SUGGESTION_DISMISSED_KEY = 'sync_suggestion_dismissed';
const MOMENT_THRESHOLD = 7;

// ─── Props ────────────────────────────────────────────────────────────────────

interface SyncSuggestionCardProps {
  momentCount: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * One-time suggestion card that appears on the Capture tab after the user
 * has created >= 7 moments — encouraging them to set up cloud sync.
 *
 * Conditions for visibility:
 *   - momentCount >= 7
 *   - Not previously dismissed (AsyncStorage key absent or 'false')
 *   - Sync is not already enabled
 *
 * On dismiss: persists dismissal key to AsyncStorage so the card never
 * reappears, and the Settings tab can show a subtle badge as a gentle reminder.
 */
export function SyncSuggestionCard({ momentCount }: SyncSuggestionCardProps) {
  const { syncEnabled } = useSync();
  const router = useRouter();
  const [dismissed, setDismissed] = useState(true); // start hidden, reveal after check
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const value = await AsyncStorage.getItem(SYNC_SUGGESTION_DISMISSED_KEY);
      setDismissed(value === 'true');
      setLoaded(true);
    })();
  }, []);

  // Only render when conditions are met
  if (!loaded) return null;
  if (dismissed) return null;
  if (syncEnabled) return null;
  if (momentCount < MOMENT_THRESHOLD) return null;

  async function handleDismiss() {
    await AsyncStorage.setItem(SYNC_SUGGESTION_DISMISSED_KEY, 'true');
    setDismissed(true);
  }

  function handleSetUpSync() {
    // Navigate to Settings tab where the Cloud Sync section lives
    router.push('/(tabs)/settings');
  }

  return (
    <Card className="mb-4">
      <AppText variant="label" className="mb-1">
        Your journal is growing
      </AppText>
      <AppText variant="muted" className="mb-4 leading-relaxed">
        Want to back it up to the cloud? Your entries stay private — you
        control them.
      </AppText>

      <View className="flex-row gap-3">
        <Button
          label="Not now"
          variant="ghost"
          className="flex-1"
          onPress={handleDismiss}
        />
        <Button
          label="Set up sync"
          variant="primary"
          className="flex-1"
          onPress={handleSetUpSync}
        />
      </View>
    </Card>
  );
}
