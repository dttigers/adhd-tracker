import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

const ONBOARDING_KEY = "@adhd_tracker/onboarding_completed";

export interface UseOnboardingReturn {
  isLoading: boolean;
  hasCompleted: boolean;
  completeOnboarding: () => Promise<void>;
}

/**
 * Hook for managing first-launch onboarding state.
 *
 * - isLoading: true while reading from AsyncStorage (prevents flash of onboarding)
 * - hasCompleted: true if the user has previously completed onboarding
 * - completeOnboarding: persists completion to storage and updates state
 */
export function useOnboarding(): UseOnboardingReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const value = await AsyncStorage.getItem(ONBOARDING_KEY);
        setHasCompleted(value === "true");
      } catch {
        // Default to not completed if storage read fails
        setHasCompleted(false);
      } finally {
        setIsLoading(false);
      }
    }

    checkOnboarding();
  }, []);

  async function completeOnboarding(): Promise<void> {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, "true");
      setHasCompleted(true);
    } catch {
      // If storage write fails, still mark as completed in memory
      setHasCompleted(true);
    }
  }

  return { isLoading, hasCompleted, completeOnboarding };
}
