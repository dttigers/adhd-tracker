import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <View className="flex-1 px-6 pt-8">
        <Text className="font-heading-bold text-2xl text-text-primary mb-2">
          Settings
        </Text>
        <Text className="font-sans text-sm text-text-muted">
          Version 1.0.0
        </Text>
      </View>
    </SafeAreaView>
  );
}
