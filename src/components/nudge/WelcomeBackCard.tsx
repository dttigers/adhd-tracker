import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from '@/src/components/ui/AppText';
import { Card } from '@/src/components/ui/Card';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTodayDateString(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

/**
 * Returns the number of days between two YYYY-MM-DD strings.
 * Returns 0 if either is missing or invalid.
 */
function daysBetween(dateA: string, dateB: string): number {
  try {
    const msA = new Date(dateA).getTime();
    const msB = new Date(dateB).getTime();
    if (isNaN(msA) || isNaN(msB)) return 0;
    return Math.floor(Math.abs(msB - msA) / (1000 * 60 * 60 * 24));
  } catch {
    return 0;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * WelcomeBackCard — shown when the user returns after 5+ days away.
 * Warm and non-judgmental. No streak framing, no absence count, no guilt.
 * Dismissed state lives in React state only (not persisted) — one appearance per return session.
 */
export function WelcomeBackCard() {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('last_open_date').then((lastDate) => {
      if (!lastDate) return;
      const today = getTodayDateString();
      const days = daysBetween(lastDate, today);
      if (days >= 5) {
        setShow(true);
      }
    }).catch((err) => {
      console.warn('[WelcomeBackCard] Failed to read last_open_date:', err);
    });
  }, []);

  if (!show || dismissed) return null;

  return (
    <Card
      className="mb-4"
      style={{
        borderColor: '#C8956C',
        borderWidth: 1,
      }}
    >
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-3">
          <AppText variant="heading" className="text-base mb-1">
            Good to see you
          </AppText>
          <AppText variant="body" className="leading-relaxed text-sm">
            No catching up needed — just start wherever you are.
          </AppText>
        </View>
        <Pressable
          onPress={() => setDismissed(true)}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          accessibilityLabel="Dismiss"
          accessibilityRole="button"
        >
          <Ionicons name="close" size={18} color="#7A6A5A" />
        </Pressable>
      </View>
    </Card>
  );
}
