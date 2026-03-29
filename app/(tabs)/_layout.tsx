import { useEffect, useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { colors } from "@/src/constants/colors";
import { useSync } from "@/src/hooks/useSync";
import { SYNC_SUGGESTION_DISMISSED_KEY } from "@/src/components/sync/SyncSuggestionCard";

const TAB_BAR_STYLE = {
  backgroundColor: colors.surface.base,
  borderTopColor: colors.surface.overlay,
  borderTopWidth: 1,
  height: 64,
  paddingBottom: 8,
};

const ACTIVE_COLOR = colors.accent.primary;    // Warm terracotta
const INACTIVE_COLOR = colors.text.muted;       // Disabled/tertiary

export default function TabLayout() {
  const { syncEnabled } = useSync();
  const [suggestionDismissed, setSuggestionDismissed] = useState(false);

  // Listen for AsyncStorage changes to the suggestion dismissed flag
  useEffect(() => {
    async function checkDismissed() {
      const value = await AsyncStorage.getItem(SYNC_SUGGESTION_DISMISSED_KEY);
      setSuggestionDismissed(value === 'true');
    }
    checkDismissed();

    // Re-check every 2 seconds to pick up changes from SyncSuggestionCard
    // (AsyncStorage doesn't have native change listeners in RN)
    const interval = setInterval(checkDismissed, 2000);
    return () => clearInterval(interval);
  }, []);

  // Show badge when: suggestion was dismissed AND sync is still not enabled
  const showSettingsBadge = suggestionDismissed && !syncEnabled;

  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        tabBarStyle: TAB_BAR_STYLE,
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontFamily: "Nunito_600SemiBold",
          fontSize: 11,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Capture",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pencil-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reflect"
        options={{
          title: "Reflect",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="journal-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: "Insights",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="settings-outline" size={size} color={color} />
              {showSettingsBadge && (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: colors.accent.primary,
                  }}
                />
              )}
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
