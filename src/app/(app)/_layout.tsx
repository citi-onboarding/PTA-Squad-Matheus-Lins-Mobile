import { Tabs } from "expo-router";
import { Bell, House, LogOut, TriangleAlert } from "lucide-react-native";

import { useSession } from "@/providers";
import { colors } from "@/styles/tokens";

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
        tabBarStyle: {
          backgroundColor: colors["canvas-secondary"],
          borderTopColor: colors.divider,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Início", tabBarIcon: (p) => <House {...p} /> }}
      />
      <Tabs.Screen
        name="risk"
        options={{
          title: "Risco",
          tabBarIcon: (p) => <TriangleAlert {...p} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{ title: "Avisos", tabBarIcon: (p) => <Bell {...p} /> }}
      />
      <Tabs.Screen
        name="sign-out"
        options={{ title: "Sair", tabBarIcon: (p) => <LogOut {...p} /> }}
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
