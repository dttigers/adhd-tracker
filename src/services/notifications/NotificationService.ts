import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NOTIFICATION_PROMPTS } from '../../data/notification-prompts';

// ─── Storage keys ─────────────────────────────────────────────────────────────

const KEYS = {
  REMINDER_ENABLED: 'reminder_enabled',
  REMINDER_HOUR: 'reminder_hour',
  REMINDER_MINUTE: 'reminder_minute',
} as const;

const NOTIFICATION_ID = 'daily-reflection';

// ─── Permissions ──────────────────────────────────────────────────────────────

/**
 * Requests notification permission on iOS.
 * Returns true if permission was granted.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: false,
    },
  });
  return status === 'granted';
}

// ─── Schedule / Cancel ────────────────────────────────────────────────────────

/**
 * Schedules (or reschedules) the daily reflection reminder at the given time.
 * Cancels any existing reminder first so there's only ever one active.
 * Picks a random warm prompt from the pool.
 */
export async function scheduleReflectionReminder(
  hour: number,
  minute: number
): Promise<void> {
  // Cancel existing before rescheduling
  await cancelReflectionReminder();

  const randomPrompt =
    NOTIFICATION_PROMPTS[Math.floor(Math.random() * NOTIFICATION_PROMPTS.length)];

  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: {
      title: 'Time to reflect',
      body: randomPrompt,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  console.log('[NotificationService] Reminder scheduled at', `${hour}:${String(minute).padStart(2, '0')}`);
}

/**
 * Cancels the daily reflection reminder.
 */
export async function cancelReflectionReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
  console.log('[NotificationService] Reminder cancelled');
}

// ─── Rotation ─────────────────────────────────────────────────────────────────

/**
 * Called on every app open to rotate the notification prompt.
 * Since DAILY triggers repeat the same content, we reschedule with a new
 * random prompt to vary the message each day.
 * No-ops if no reminder is scheduled.
 */
export async function rescheduleForRotation(): Promise<void> {
  const settings = await getReminderSettings();
  if (!settings.enabled) return;

  const all = await Notifications.getAllScheduledNotificationsAsync();
  const existing = all.find((n) => n.identifier === NOTIFICATION_ID);
  if (!existing) return;

  // Reschedule with new random prompt at the same time
  await scheduleReflectionReminder(settings.hour, settings.minute);
  console.log('[NotificationService] Prompt rotated on app open');
}

// ─── Settings persistence ─────────────────────────────────────────────────────

export interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: false,
  hour: 19,
  minute: 0,
};

/**
 * Reads reminder settings from AsyncStorage.
 * Returns defaults if not set (enabled=false).
 */
export async function getReminderSettings(): Promise<ReminderSettings> {
  try {
    const [enabledRaw, hourRaw, minuteRaw] = await AsyncStorage.multiGet([
      KEYS.REMINDER_ENABLED,
      KEYS.REMINDER_HOUR,
      KEYS.REMINDER_MINUTE,
    ]);

    const enabledStr = enabledRaw[1];
    if (enabledStr === null) return DEFAULT_SETTINGS;

    return {
      enabled: enabledStr === 'true',
      hour: hourRaw[1] !== null ? parseInt(hourRaw[1], 10) : DEFAULT_SETTINGS.hour,
      minute: minuteRaw[1] !== null ? parseInt(minuteRaw[1], 10) : DEFAULT_SETTINGS.minute,
    };
  } catch (err) {
    console.warn('[NotificationService] Failed to read reminder settings:', err);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Persists reminder settings to AsyncStorage.
 */
export async function saveReminderSettings(
  enabled: boolean,
  hour: number,
  minute: number
): Promise<void> {
  try {
    await AsyncStorage.multiSet([
      [KEYS.REMINDER_ENABLED, String(enabled)],
      [KEYS.REMINDER_HOUR, String(hour)],
      [KEYS.REMINDER_MINUTE, String(minute)],
    ]);
  } catch (err) {
    console.warn('[NotificationService] Failed to save reminder settings:', err);
  }
}
