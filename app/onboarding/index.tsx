import { View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useState } from "react";
import { AppText } from "@/src/components/ui/AppText";
import { Button } from "@/src/components/ui/Button";
import { useOnboarding } from "@/src/hooks/useOnboarding";

const STEPS = [
  {
    title: "Welcome to ADHD Tracker",
    body: "A private space to understand how your ADHD brain works — on your terms, at your pace.",
    showCTA: false,
  },
  {
    title: "Our Promise",
    body: "No streaks. No guilt. No \"you missed it.\"\n\nJust a warm space to notice your patterns and learn how you operate.",
    showCTA: false,
  },
  {
    title: "Ready to Start",
    body: "Capture moments as they happen — no pressure, no rules. Your patterns will emerge gently over time.",
    showCTA: true,
  },
] as const;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const { completeOnboarding } = useOnboarding();
  const router = useRouter();

  async function handleComplete() {
    await completeOnboarding();
    router.replace("/(tabs)");
  }

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  }

  const currentStep = STEPS[step];
  const isLastStep = step === STEPS.length - 1;

  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      {/* Skip button */}
      <View className="flex-row justify-end px-6 pt-2">
        <Pressable
          onPress={handleComplete}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <AppText variant="muted" className="text-text-secondary">
            Skip
          </AppText>
        </Pressable>
      </View>

      {/* Content */}
      <View className="flex-1 items-center justify-center px-8">
        <View className="w-full max-w-sm">
          <AppText
            variant="heading"
            className="text-2xl text-text-primary mb-4 text-center"
          >
            {currentStep.title}
          </AppText>
          <AppText
            variant="body"
            className="text-text-secondary text-center leading-loose"
          >
            {currentStep.body}
          </AppText>
        </View>
      </View>

      {/* Dot indicators */}
      <View className="flex-row justify-center gap-2 pb-6">
        {STEPS.map((_, i) => (
          <View
            key={i}
            className={
              i === step
                ? "w-6 h-2 rounded-pill bg-accent-primary"
                : "w-2 h-2 rounded-pill bg-surface-overlay"
            }
          />
        ))}
      </View>

      {/* CTA button */}
      <View className="px-8 pb-8">
        <Button
          label={isLastStep ? "Get Started" : "Continue"}
          variant="primary"
          onPress={handleNext}
          className="w-full"
        />
      </View>
    </SafeAreaView>
  );
}
