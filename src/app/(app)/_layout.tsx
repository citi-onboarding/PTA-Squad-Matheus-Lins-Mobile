import { Tabs } from "expo-router";
import {
  Bell,
  House,
  type LucideIcon,
  LogOut,
  TriangleAlert,
} from "lucide-react-native";
import type { ColorValue } from "react-native";

import { useSession } from "@/providers";
import { colors } from "@/styles/tokens";

// Icons get only color and size: on web an SVG turns unknown props such as
// `focused` into invalid DOM attributes.
const tabIcon = (Icon: LucideIcon) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Icon color={color} size={size} />;
  };

// Signed-in navigation (MH-03). Sair is a tab that signs out instead of
// opening a screen.
export default function AppLayout() {
  const { signOut } = useSession();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors["text-secondary"],
        // Midnight Radiance 2: glass bar, 48 px targets, tinted active tab.
        tabBarActiveBackgroundColor: colors["primary-tint"],
        tabBarItemStyle: { minHeight: 48 },
        tabBarStyle: {
          backgroundColor: colors["glass-bottom"],
          borderTopColor: colors.hairline,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Início", tabBarIcon: tabIcon(House) }}
      />
      <Tabs.Screen
        name="risk"
        options={{ title: "Risco", tabBarIcon: tabIcon(TriangleAlert) }}
      />
      <Tabs.Screen
        name="alerts"
        options={{ title: "Avisos", tabBarIcon: tabIcon(Bell) }}
      />
      <Tabs.Screen
        name="sign-out"
        options={{ title: "Sair", tabBarIcon: tabIcon(LogOut) }}
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            void signOut();
          },
        }}
      />
    </Tabs>
  );
}
