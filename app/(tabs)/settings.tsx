import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/src/components/ui/AppText";
import { Card } from "@/src/components/ui/Card";
import { Button } from "@/src/components/ui/Button";
import { usePrivacyLock } from "@/src/hooks/usePrivacyLock";
import { useSync } from "@/src/hooks/useSync";
import { EmailOtpFlow } from "@/src/components/auth/EmailOtpFlow";
import { supabase } from "@/src/services/supabase";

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

// ── Sync status color tokens ───────────────────────────────────────────────────
const STATUS_COLORS = {
  synced: "#6B8F71",  // Muted green
  pending: "#C8956C", // Accent amber
  error: "#B85C5C",   // Muted red
  disabled: "#7A6A5A", // Text muted
} as const;

export default function SettingsScreen() {
  const {
    lockEnabled,
    timeoutSeconds,
    authenticate,
    enableLock,
    disableLock,
    setLockTimeout,
  } = usePrivacyLock();

  const { status, syncEnabled, enableSync, disableSync } = useSync();

  const [isTogglingLock, setIsTogglingLock] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  // Load current Supabase session email on mount
  useState(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user.email) {
        setUserEmail(data.session.user.email);
      }
    })();
  });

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
        const authed = await authenticate();
        if (authed) {
          await disableLock();
        }
      }
    } finally {
      setIsTogglingLock(false);
    }
  }

  // ── Sync handlers ─────────────────────────────────────────────────────────

  function handleAuthenticated() {
    setShowAuthModal(false);
    // Fetch email to display
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user.email) {
        setUserEmail(data.session.user.email);
      }
    });
    enableSync();
  }

  function handleDisableSync() {
    Alert.alert(
      "Disable Cloud Sync",
      "Your existing entries will remain on this device. You can re-enable sync at any time.",
      [
        { text: "Keep sync on", style: "cancel" },
        {
          text: "Disable",
          style: "destructive",
          onPress: () => disableSync(),
        },
      ]
    );
  }

  async function handleSignOut() {
    Alert.alert(
      "Sign Out",
      "This will sign you out of cloud sync. Your local entries are unaffected.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: async () => {
            await disableSync();
            await supabase.auth.signOut();
            setUserEmail(null);
          },
        },
      ]
    );
  }

  function handleStatusTap() {
    if (status === "error") {
      Alert.alert(
        "Sync Issue",
        "Some entries couldn't be synced. They're safely stored on your device and will retry automatically.",
        [{ text: "OK" }]
      );
    }
  }

  // ── Sync status display ───────────────────────────────────────────────────

  function renderSyncStatus() {
    if (!syncEnabled || status === "disabled") return null;

    const label =
      status === "synced"
        ? "All synced"
        : status === "pending"
        ? "Syncing..."
        : "Sync issue";

    const iconName =
      status === "synced"
        ? "checkmark-circle"
        : status === "pending"
        ? "sync-circle"
        : "warning";

    const color = STATUS_COLORS[status];

    return (
      <Pressable
        onPress={status === "error" ? handleStatusTap : undefined}
        style={{ flexDirection: "row", alignItems: "center" }}
      >
        <Ionicons name={iconName as any} size={16} color={color} />
        <AppText
          variant="caption"
          className="ml-1.5"
          style={{ color }}
        >
          {label}
        </AppText>
      </Pressable>
    );
  }

  // ── Sync section content ──────────────────────────────────────────────────

  function renderSyncSection() {
    if (!syncEnabled || !userEmail) {
      // Not authenticated / sync not set up
      return (
        <Card className="mb-4">
          <AppText variant="label" className="mb-1">
            Back up your journal to the cloud
          </AppText>
          <AppText variant="muted" className="mb-4 leading-relaxed text-sm">
            Your entries are private and encrypted. Sync lets you restore them
            if you switch devices.
          </AppText>
          <Button
            label="Set up sync"
            variant="primary"
            onPress={() => setShowAuthModal(true)}
          />
        </Card>
      );
    }

    // Authenticated and sync enabled
    return (
      <Card className="mb-4">
        {/* Status row */}
        <View className="flex-row items-center justify-between py-1">
          <AppText variant="label">Sync status</AppText>
          {renderSyncStatus()}
        </View>

        <View className="h-px bg-surface-overlay my-3" />

        {/* Signed in as */}
        <View className="flex-row items-center justify-between py-1">
          <AppText variant="muted" className="text-sm">
            Signed in as
          </AppText>
          <AppText
            variant="caption"
            className="text-accent-soft"
            numberOfLines={1}
            style={{ maxWidth: 200 }}
          >
            {userEmail}
          </AppText>
        </View>

        <View className="h-px bg-surface-overlay my-3" />

        {/* Disable sync */}
        <Pressable
          onPress={handleDisableSync}
          android_ripple={{ color: "#362D20" }}
          className="py-1"
        >
          <AppText variant="label" className="text-[#C8956C]">
            Disable sync
          </AppText>
        </Pressable>

        <View className="h-px bg-surface-overlay my-3" />

        {/* Sign out */}
        <Pressable
          onPress={handleSignOut}
          android_ripple={{ color: "#362D20" }}
          className="py-1"
        >
          <AppText variant="label" className="text-[#B85C5C]">
            Sign out
          </AppText>
        </Pressable>
      </Card>
    );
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

        {/* ── Cloud Sync section ─────────────────────────── */}
        <AppText variant="label" className="text-xs uppercase tracking-widest mb-2 text-text-muted">
          Cloud Sync
        </AppText>
        {renderSyncSection()}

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

      {/* ── Email OTP auth modal ──────────────────────────── */}
      <Modal
        visible={showAuthModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAuthModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.6)",
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: "#1A1612",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 24,
              paddingBottom: 40,
            }}
          >
            <EmailOtpFlow
              onAuthenticated={handleAuthenticated}
              onCancel={() => setShowAuthModal(false)}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
