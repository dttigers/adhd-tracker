import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText } from "@/src/components/ui/AppText";
import { Card } from "@/src/components/ui/Card";

export default function ReflectScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-base">
      <View className="flex-1 items-center justify-center px-6">
        <Card className="w-full max-w-sm p-6">
          <AppText variant="heading" className="text-xl mb-3">
            Reflection comes when you're ready.
          </AppText>
          <AppText variant="body" className="text-text-secondary">
            Check back after you've captured a few moments.
          </AppText>
        </Card>
      </View>
    </SafeAreaView>
  );
}
