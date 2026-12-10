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
import {
  PillTabButton,
  floatingTabBarStyles,
  useTabBarBottom,
  useTabBarHeight,
} from "@/shared/floating-tab-bar";
import { colors } from "@/styles/tokens";

// Icons get only color and size: on web an SVG turns unknown props such as
// `focused` into invalid DOM attributes.
const tabIcon = (Icon: LucideIcon) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Icon color={color} size={size} />;
  };

// Signed-in navigation (MH-03). Sair is a tab that signs out instead of
// opening a screen. The bar floats as a pill (MH-10).
export default function AppLayout() {
  const { signOut } = useSession();
  const bottom = useTabBarBottom();
  const height = useTabBarHeight();

  return (
    <Tabs
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors["text-secondary"],
        // Midnight Radiance 2: glass pill, 48 px targets, tinted active pill.
        tabBarActiveBackgroundColor: colors["primary-tint"],
        tabBarLabelPosition: "below-icon",
        tabBarItemStyle: floatingTabBarStyles.item,
        tabBarButton: PillTabButton,
        tabBarStyle: [floatingTabBarStyles.bar, { bottom, height }],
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
