import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

const STORE_KEY_LOCK_ENABLED = "privacy_lock_enabled";
const STORE_KEY_LOCK_TIMEOUT = "privacy_lock_timeout";

const DEFAULT_TIMEOUT_SECONDS = 60;

export interface PrivacyLockState {
  isLocked: boolean;
  lockEnabled: boolean;
  timeoutSeconds: number;
  authenticate: () => Promise<boolean>;
  enableLock: () => Promise<{ success: boolean; error?: string }>;
  disableLock: () => Promise<void>;
  setLockTimeout: (seconds: number) => Promise<void>;
  checkHardware: () => Promise<{ hasHardware: boolean; isEnrolled: boolean }>;
}

/**
 * Manages privacy lock state: biometric/PIN authentication, AppState-based
 * background timeout, and SecureStore persistence for lock settings.
 *
 * Usage: call in _layout.tsx (root) so AppState listener is always active.
 */
export function usePrivacyLock(): PrivacyLockState {
  const [isLocked, setIsLocked] = useState(false);
  const [lockEnabled, setLockEnabled] = useState(false);
  const [timeoutSeconds, setTimeoutSecondsState] = useState(DEFAULT_TIMEOUT_SECONDS);

  // Tracks when app went to background so we can compute elapsed time on resume
  const backgroundTimeRef = useRef<number | null>(null);
  // Tracks latest lockEnabled value inside AppState callback without stale closure
  const lockEnabledRef = useRef(lockEnabled);
  const timeoutSecondsRef = useRef(timeoutSeconds);

  useEffect(() => {
    lockEnabledRef.current = lockEnabled;
  }, [lockEnabled]);

  useEffect(() => {
    timeoutSecondsRef.current = timeoutSeconds;
  }, [timeoutSeconds]);

  // Load persisted settings on mount
  useEffect(() => {
    let cancelled = false;
    async function loadSettings() {
      try {
        const [enabledVal, timeoutVal] = await Promise.all([
          SecureStore.getItemAsync(STORE_KEY_LOCK_ENABLED),
          SecureStore.getItemAsync(STORE_KEY_LOCK_TIMEOUT),
        ]);

        if (cancelled) return;

        const enabled = enabledVal === "true";
        const timeout = timeoutVal ? parseInt(timeoutVal, 10) : DEFAULT_TIMEOUT_SECONDS;

        setLockEnabled(enabled);
        setTimeoutSecondsState(timeout);
        lockEnabledRef.current = enabled;
        timeoutSecondsRef.current = timeout;

        // Lock immediately on cold launch if lock is enabled
        if (enabled) {
          setIsLocked(true);
        }
      } catch {
        // If SecureStore read fails (e.g. Expo Go), remain unlocked
      }
    }
    loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  // AppState listener — engages lock after timeout in background
  useEffect(() => {
    function handleAppStateChange(nextState: AppStateStatus) {
      if (nextState === "background" || nextState === "inactive") {
        backgroundTimeRef.current = Date.now();
      } else if (nextState === "active") {
        if (
          lockEnabledRef.current &&
          backgroundTimeRef.current !== null &&
          timeoutSecondsRef.current > 0
        ) {
          const elapsed = Date.now() - backgroundTimeRef.current;
          if (elapsed >= timeoutSecondsRef.current * 1000) {
            setIsLocked(true);
          }
        }
        backgroundTimeRef.current = null;
      }
    }

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, []);

  const checkHardware = useCallback(async () => {
    try {
      const [hasHardware, isEnrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      return { hasHardware, isEnrolled };
    } catch {
      return { hasHardware: false, isEnrolled: false };
    }
  }, []);

  const authenticate = useCallback(async (): Promise<boolean> => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock your journal",
        fallbackLabel: "Use passcode",
        cancelLabel: "Cancel",
      });
      if (result.success) {
        setIsLocked(false);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const enableLock = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    // Try to authenticate — this checks biometrics first, then falls back to device passcode.
    // If the user can authenticate by any method, lock is available.
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify to enable App Lock",
        fallbackLabel: "Use passcode",
        cancelLabel: "Cancel",
        disableDeviceFallback: false,
      });
      if (!result.success) {
        return {
          success: false,
          error: "Authentication cancelled. App Lock was not enabled.",
        };
      }
      await SecureStore.setItemAsync(STORE_KEY_LOCK_ENABLED, "true");
      setLockEnabled(true);
      lockEnabledRef.current = true;
      return { success: true };
    } catch {
      return {
        success: false,
        error: "Authentication is not available on this device. Set up a passcode or biometrics in your device settings.",
      };
    }
  }, []);

  const disableLock = useCallback(async () => {
    try {
      await SecureStore.setItemAsync(STORE_KEY_LOCK_ENABLED, "false");
      setLockEnabled(false);
      lockEnabledRef.current = false;
      setIsLocked(false);
    } catch {
      // Best-effort; state is already updated in-memory
    }
  }, []);

  const setLockTimeout = useCallback(async (seconds: number) => {
    try {
      await SecureStore.setItemAsync(STORE_KEY_LOCK_TIMEOUT, String(seconds));
      setTimeoutSecondsState(seconds);
      timeoutSecondsRef.current = seconds;
    } catch {
      // Best-effort
    }
  }, []);

  return {
    isLocked,
    lockEnabled,
    timeoutSeconds,
    authenticate,
    enableLock,
    disableLock,
    setLockTimeout,
    checkHardware,
  };
}
