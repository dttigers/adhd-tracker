import "../global.css"; // Must be first import — required by NativeWind
import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";
import { DMSans_500Medium, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useOnboarding } from "@/src/hooks/useOnboarding";
import { OnboardingFlow } from "@/src/components/onboarding/OnboardingFlow";
import { usePrivacyLock } from "@/src/hooks/usePrivacyLock";
import { LockOverlay } from "@/src/components/privacy/LockOverlay";
import { SyncProvider } from "@/src/hooks/useSync";
import { rescheduleForRotation } from "@/src/services/notifications/NotificationService";

export { ErrorBoundary } from "expo-router";

// ─── Notification handler ─────────────────────────────────────────────────────
// REQUIRED for iOS foreground notifications — must be called before any notification fires.
// Badge is off to avoid pressure/urgency; sound is off for a calm experience.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  const { isLoading, hasCompleted, completeOnboarding } = useOnboarding();
  const { isLocked, authenticate } = usePrivacyLock();

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  useEffect(() => {
    if (fontsLoaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  // On every app open: track last_open_date for the re-engagement nudge,
  // and rotate the daily notification prompt.
  useEffect(() => {
    const today = new Date();
    const dateStr = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');

    AsyncStorage.setItem('last_open_date', dateStr).catch((err) => {
      console.warn('[Layout] Failed to write last_open_date:', err);
    });

    rescheduleForRotation().catch((err) => {
      console.warn('[Layout] Failed to reschedule notification rotation:', err);
    });
  }, []);

  if (!fontsLoaded || isLoading) {
    return null;
  }

  if (!hasCompleted) {
    return <OnboardingFlow onComplete={completeOnboarding} />;
  }

  return (
    // SyncProvider wraps the full app so all tabs can access sync context.
    // It is placed after db initialization (fonts + onboarding checks complete).
    <SyncProvider>
      {/* Relative-positioned wrapper so the absolute LockOverlay can cover everything */}
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="+not-found" />
        </Stack>

        {/* Lock overlay renders above the entire navigation stack including the tab bar */}
        {isLocked && (
          <LockOverlay
            authenticate={authenticate}
            // authenticate() already sets isLocked = false on success; this
            // callback is a no-op hook for any additional unlock side-effects.
            onUnlock={() => {}}
          />
        )}
      </View>
    </SyncProvider>
  );
}
