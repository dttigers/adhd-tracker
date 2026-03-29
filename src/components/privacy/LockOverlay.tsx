import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Button } from "@/src/components/ui/Button";
import { AppText } from "@/src/components/ui/AppText";
import { colors } from "@/src/constants/colors";

interface LockOverlayProps {
  /** Called by the parent after successful authentication. */
  onUnlock: () => void;
  /** Triggers the biometric/PIN auth prompt. Returns true on success. */
  authenticate: () => Promise<boolean>;
}

/**
 * Full-screen privacy lock overlay.
 *
 * Rendered in the root _layout.tsx above all navigation so no journal
 * content is ever visible while the app is locked.
 *
 * Compliant with anti-shame UX rules: uses warm, welcoming language and
 * avoids words like "failed", "error", or "denied".
 */
export function LockOverlay({ onUnlock, authenticate }: LockOverlayProps) {
  const opacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  // Gentle fade-in on mount
  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300 });
  }, [opacity]);

  // Auto-prompt on mount so the user does not have to tap
  useEffect(() => {
    let cancelled = false;
    async function promptOnMount() {
      const success = await authenticate();
      if (!cancelled && success) {
        onUnlock();
      }
    }
    promptOnMount();
    return () => {
      cancelled = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleUnlockPress() {
    const success = await authenticate();
    if (success) {
      onUnlock();
    }
  }

  return (
    <Animated.View style={[styles.overlay, animatedStyle]}>
      <View style={styles.content}>
        <AppText style={styles.icon}>{"🔒"}</AppText>
        <AppText variant="heading" style={styles.greeting}>
          Welcome back
        </AppText>
        <AppText variant="muted" style={styles.subtitle}>
          Your journal is waiting for you
        </AppText>

        <View style={styles.buttonWrapper}>
          <Button
            label="Tap to unlock"
            variant="primary"
            onPress={handleUnlockPress}
          />
        </View>

        <AppText variant="caption" style={styles.hint}>
          Try again anytime — your journal is here when you are
        </AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    backgroundColor: colors.surface.base,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  icon: {
    fontSize: 48,
    marginBottom: 8,
  },
  greeting: {
    fontSize: 28,
    textAlign: "center",
    color: colors.text.primary,
  },
  subtitle: {
    textAlign: "center",
    color: colors.text.secondary,
    marginBottom: 8,
  },
  buttonWrapper: {
    marginTop: 16,
    width: "100%",
  },
  hint: {
    textAlign: "center",
    color: colors.text.muted,
    marginTop: 12,
  },
});
