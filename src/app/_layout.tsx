import { Stack } from "expo-router";

import { OfflineAlerts } from "@/features/manager-alerts";
import { SessionGate } from "@/features/manager-auth";
import { AppProviders, useSession } from "@/providers";

import "@/styles/global.css";

// The routing layer declares navigation and nothing else (rule R1).
// Providers, fonts and the splash screen live in @/providers/app-providers.
export default function RootLayout() {
  return (
    <AppProviders>
      <SessionGate
        renderOffline={(fallback) => <OfflineAlerts>{fallback}</OfflineAlerts>}
      >
        <RootStack />
      </SessionGate>
    </AppProviders>
  );
}

// Protected groups drop their screens from history when the guard flips, so
// back never reopens signed-in content after sign-out (MA-08, MH-04).
function RootStack() {
  const { status } = useSession();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={status === "signedIn"}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={status === "signedOut"}>
        <Stack.Screen name="(auth)/sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
