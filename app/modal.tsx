import { StatusBar } from "expo-status-bar";
import { Platform, View, Text } from "react-native";

export default function ModalScreen() {
  return (
    <View className="bg-surface-base flex-1 items-center justify-center">
      <Text className="text-text-primary font-sans-bold text-xl">Modal</Text>
      <StatusBar style={Platform.OS === "ios" ? "light" : "auto"} />
    </View>
  );
}
