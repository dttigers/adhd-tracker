import { useState } from "react";
import { Alert, Pressable, ScrollView, Switch, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { AppText } from "@/src/components/ui/AppText";
import { Card } from "@/src/components/ui/Card";
import { usePrivacyLock } from "@/src/hooks/usePrivacyLock";

// Timeout options shown in the picker
const TIMEOUT_OPTIONS: { label: string; value: number }[] = [
  { label: "30 seconds", value: 30 },
  { label: "1 minute", value: 60 },
  { label: "5 minutes", value: 300 },
  { label: "Never", value: 0 },
];

function getTimeoutLabel(seconds: number): string {
  return (
    TIMEOUT_OPTIONS.find((o) => o.value === seconds)?.label ?? "1 minute"
  );
}

export default function SettingsScreen() {
  const {
    lockEnabled,
    timeoutSeconds,
    authenticate,
    enableLock,
    disableLock,
    setLockTimeout,
  } = usePrivacyLock();

  const [isTogglingLock, setIsTogglingLock] = useState(false);

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  // Cycles through available timeout options when tapped
  async function handleTimeoutCycle() {
    const currentIndex = TIMEOUT_OPTIONS.findIndex(
      (o) => o.value === timeoutSeconds
    );
    const nextIndex = (currentIndex + 1) % TIMEOUT_OPTIONS.length;
    await setLockTimeout(TIMEOUT_OPTIONS[nextIndex].value);
  }

  async function handleLockToggle(value: boolean) {
    if (isTogglingLock) return;
    setIsTogglingLock(true);
    try {
      if (value) {
        // Enabling lock: verify biometric hardware is available
        const result = await enableLock();
        if (!result.success) {
          Alert.alert(
            "App Lock Unavailable",
            result.error ??
              "Set up Face ID or fingerprint in your device settings to use App Lock.",
            [{ text: "OK" }]
          );
        }
      } else {
        // Disabling lock: require authentication first
        const authed = await authenticate();
        if (authed) {
          await disableLock();
        }
        // If auth fails or is cancelled, toggle stays enabled (no action needed)
      }
    } finally {
      setIsTogglingLock(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 32, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Page heading */}
        <AppText variant="heading" className="text-2xl mb-6">
          Settings
        </AppText>

        {/* ── Privacy section ───────────────────────────── */}
        <AppText variant="label" className="text-xs uppercase tracking-widest mb-2 text-text-muted">
          Privacy
        </AppText>
        <Card className="mb-4">
          {/* App Lock toggle row */}
          <View className="flex-row items-center justify-between py-1">
            <View className="flex-1 mr-4">
              <AppText variant="label">App Lock</AppText>
              <AppText variant="caption" className="mt-0.5">
                {lockEnabled
                  ? "Require biometric or PIN to open"
                  : "Unlock with Face ID or fingerprint"}
              </AppText>
            </View>
            <Switch
              value={lockEnabled}
              onValueChange={handleLockToggle}
              disabled={isTogglingLock}
              trackColor={{
                false: "#362D20",
                true: "#C8956C",
              }}
              thumbColor={lockEnabled ? "#F5EDD8" : "#7A6A5A"}
            />
          </View>

          {/* Timeout picker row — only visible when lock is enabled */}
          {lockEnabled && (
            <>
              <View className="h-px bg-surface-overlay my-3" />
              <Pressable
                className="flex-row items-center justify-between py-1"
                onPress={handleTimeoutCycle}
                android_ripple={{ color: "#362D20" }}
              >
                <AppText variant="label">Lock after</AppText>
                <View className="flex-row items-center">
                  <AppText variant="body" className="text-accent-primary mr-1">
                    {getTimeoutLabel(timeoutSeconds)}
                  </AppText>
                  <AppText variant="caption">›</AppText>
                </View>
              </Pressable>
            </>
          )}

          <View className="h-px bg-surface-overlay my-3" />

          {/* Encryption info */}
          <AppText variant="muted" className="text-xs leading-relaxed">
            Your journal is always encrypted on this device — App Lock just
            adds a second layer of protection.
          </AppText>
        </Card>

        {/* ── About section ─────────────────────────────── */}
        <AppText variant="label" className="text-xs uppercase tracking-widest mb-2 text-text-muted">
          About
        </AppText>
        <Card>
          <View className="flex-row items-center justify-between py-1">
            <AppText variant="label">Version</AppText>
            <AppText variant="caption">{appVersion}</AppText>
          </View>

          <View className="h-px bg-surface-overlay my-3" />

          <AppText variant="muted" className="text-sm text-center leading-relaxed">
            Made with care for ADHD brains
          </AppText>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
