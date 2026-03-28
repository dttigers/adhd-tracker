import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CaptureScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <View className="flex-1 items-center justify-center px-6">
        <View className="bg-surface-raised rounded-card p-6 w-full max-w-sm">
          <Text className="font-heading-bold text-xl text-text-primary mb-3">
            What's on your mind right now?
          </Text>
          <Text className="font-sans text-base text-text-secondary leading-relaxed">
            This is your space to capture ADHD moments — no pressure, no rules.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
