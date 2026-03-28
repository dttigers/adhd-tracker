import { Link, Stack } from "expo-router";
import { View, Text } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View className="bg-surface-base flex-1 items-center justify-center p-5">
        <Text className="text-text-primary font-sans-bold text-xl">
          This screen doesn't exist.
        </Text>
        <Link href="/" className="mt-4 py-4">
          <Text className="text-accent-primary font-sans text-sm">
            Go to home screen
          </Text>
        </Link>
      </View>
    </>
  );
}
