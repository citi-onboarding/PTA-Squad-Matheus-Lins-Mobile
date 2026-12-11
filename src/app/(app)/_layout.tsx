import { Tabs } from "expo-router";
import { Bell, House, LogOut, TriangleAlert } from "lucide-react-native";

import { AlertsProvider, useAlertsCount } from "@/features/manager-alerts";
import { useSession } from "@/providers";
import {
  PillTabButton,
  tabIcon,
  floatingTabBarStyles,
  useTabBarBottom,
  useTabBarHeight,
} from "@/shared/floating-tab-bar";
import { colors } from "@/styles/tokens";

// Signed-in navigation (MH-03). Sair is a tab that signs out instead of
// opening a screen. The bar floats as a pill (MH-10).
export default function AppLayout() {
  return (
    <AlertsProvider>
      <AppTabs />
    </AlertsProvider>
  );
}

function AppTabs() {
  const alertCount = useAlertsCount();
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
        options={{
          title: "Avisos",
          tabBarIcon: tabIcon(Bell),
          tabBarBadge: alertCount || undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.canvas,
          },
          tabBarAccessibilityLabel: alertCount
            ? `Avisos (${alertCount})`
            : "Avisos",
        }}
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
