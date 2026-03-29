import { View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { AppText } from "@/src/components/ui/AppText";
import { Button } from "@/src/components/ui/Button";

const STEPS = [
  {
    title: "Welcome to ADHD Tracker",
    body: "A private space to understand how your ADHD brain works — on your terms, at your pace.",
  },
  {
    title: "Our Promise",
    body: 'No streaks. No guilt. No "you missed it."\n\nJust a warm space to notice your patterns and learn how you operate.',
  },
  {
    title: "Ready to Start",
    body: "Capture moments as they happen — no pressure, no rules. Your patterns will emerge gently over time.",
  },
] as const;

export function OnboardingFlow({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);

  const currentStep = STEPS[step];
  const isLastStep = step === STEPS.length - 1;

  function handleNext() {
    if (isLastStep) {
      onComplete();
    } else {
      setStep(step + 1);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#1A1612" }}>
      {/* Skip button */}
      <View style={{ flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: 24, paddingTop: 16 }}>
        <Pressable
          onPress={onComplete}
          hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <AppText style={{ color: "#C8956C", fontSize: 16, fontFamily: "Nunito_600SemiBold" }}>
            Skip
          </AppText>
        </Pressable>
      </View>

      {/* Content */}
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }}>
        <View style={{ width: "100%", maxWidth: 320 }}>
          <AppText
            style={{
              fontFamily: "DMSans_700Bold",
              fontSize: 24,
              color: "#F5EDD8",
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            {currentStep.title}
          </AppText>
          <AppText
            style={{
              fontFamily: "Nunito_400Regular",
              fontSize: 16,
              color: "#B8A898",
              textAlign: "center",
              lineHeight: 26,
            }}
          >
            {currentStep.body}
          </AppText>
        </View>
      </View>

      {/* Dot indicators */}
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 8, paddingBottom: 24 }}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={{
              width: i === step ? 24 : 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: i === step ? "#C8956C" : "#362D20",
            }}
          />
        ))}
      </View>

      {/* CTA button */}
      <View style={{ paddingHorizontal: 32, paddingBottom: 32 }}>
        <Button
          label={isLastStep ? "Get Started" : "Continue"}
          variant="primary"
          onPress={handleNext}
        />
      </View>
    </SafeAreaView>
  );
}
