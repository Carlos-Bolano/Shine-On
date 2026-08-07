import FloatingCapsuleNav from "@/src/components/FloatingCapsuleNav";
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={() => <FloatingCapsuleNav />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="feed" options={{ title: "Feed" }} />
      <Tabs.Screen name="collection" options={{ title: "My Collection" }} />
    </Tabs>
  );
}
