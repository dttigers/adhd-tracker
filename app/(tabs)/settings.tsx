import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText } from "@/src/components/ui/AppText";

export default function SettingsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <View className="flex-1 px-6 pt-8">
        <AppText variant="heading" className="text-2xl mb-2">
          Settings
        </AppText>
        <AppText variant="muted">Version 1.0.0</AppText>
      </View>
    </SafeAreaView>
  );
}
