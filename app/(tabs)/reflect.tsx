import { View, Text } from "react-native";

export default function ReflectScreen() {
  return (
    <View className="bg-surface-base flex-1 items-center justify-center">
      <Text className="text-text-primary font-sans text-base">
        You haven't reflected yet — no rush.
      </Text>
    </View>
  );
}
