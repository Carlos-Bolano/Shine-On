import { Colors } from "@/src/core/theme";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, usePathname } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

type TabItem = {
  name: string;
  path: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
};

const TABS: TabItem[] = [
  {
    name: "index",
    path: "/",
    label: "Home",
    icon: "home-outline",
    iconFocused: "home",
  },
  {
    name: "feed",
    path: "/feed",
    label: "Feed",
    icon: "chatbubble-outline",
    iconFocused: "chatbubble",
  },
  {
    name: "collection",
    path: "/collection",
    label: "My Collection",
    icon: "bookmarks-outline",
    iconFocused: "bookmarks",
  },
];

export default function FloatingCapsuleNav() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  const handleTabPress = (tab: TabItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (tab.path === "/") {
      router.push("/");
    } else {
      router.push(tab.path as any);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.capsule}>
        {TABS.map((tab) => {
          const active = isActive(tab.path);
          const iconName = active ? tab.iconFocused : tab.icon;
          const iconColor = active ? Colors.primary : Colors.slate[500] ?? "#999";

          return (
            <Pressable
              key={tab.name}
              style={({ pressed }) => [
                styles.tabItem,
                pressed && styles.tabItemPressed,
              ]}
              onPress={() => handleTabPress(tab)}
            >
              {active ? (
                <View style={styles.activeIconContainer}>
                  <LinearGradient
                    colors={[Colors.primary, "#ff8844"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradientBackground}
                  >
                    <Ionicons name={iconName} size={22} color="#fff" />
                  </LinearGradient>
                </View>
              ) : (
                <Ionicons name={iconName} size={22} color={iconColor} />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 100,
  },
  capsule: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    gap: 24,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
  },
  tabItemPressed: {
    opacity: 0.7,
  },
  activeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  gradientBackground: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});