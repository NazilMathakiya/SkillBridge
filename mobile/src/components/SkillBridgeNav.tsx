import React from "react";
import { router, usePathname } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const tabs = [
  { label: "Explore", route: "/explore" },
  { label: "Requests", route: "/requests" },
  { label: "Chats", route: "/chats" },
  { label: "AI", route: "/ai" },
  { label: "Profile", route: "/profile" },
] as const;

export default function SkillBridgeNav() {
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active =
          pathname === tab.route ||
          (tab.route === "/chats" && pathname.startsWith("/chat/"));

        return (
          <Pressable
            key={tab.route}
            style={[
              styles.tab,
              active && styles.activeTab,
            ]}
            onPress={() => router.push(tab.route as any)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${tab.label} tab`}
            hitSlop={4}
          >
            <Text
              style={[
                styles.label,
                active && styles.activeLabel,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E1E7E1",
    paddingVertical: 7,
    paddingHorizontal: 7,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 13,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: "#E9F0EA",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#596575",
  },
  activeLabel: {
    color: "#365A42",
    fontWeight: "800",
  },
});
