import "../global.css"; // Must be first import — required by NativeWind
import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";
import { DMSans_500Medium, DMSans_700Bold } from "@expo-google-fonts/dm-sans";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useOnboarding } from "@/src/hooks/useOnboarding";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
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

  const { isLoading: onboardingLoading, hasCompleted } = useOnboarding();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  useEffect(() => {
    if (!fontsLoaded || onboardingLoading) return;

    SplashScreen.hideAsync();

    const inOnboarding = segments[0] === "onboarding";

    if (!hasCompleted && !inOnboarding) {
      // First launch — send to onboarding
      router.replace("/onboarding");
    } else if (hasCompleted && inOnboarding) {
      // Already completed onboarding — send to main app
      router.replace("/(tabs)");
    }
  }, [fontsLoaded, onboardingLoading, hasCompleted, segments, router]);

  if (!fontsLoaded || onboardingLoading) {
    return null;
  }

  return <Slot />;
}
