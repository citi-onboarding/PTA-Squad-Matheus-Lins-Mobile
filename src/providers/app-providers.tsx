import {
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from "@expo-google-fonts/inter";
import {
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { useFonts } from "expo-font";
import { DarkTheme, type Theme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { type ReactNode, useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  type Metrics,
  SafeAreaProvider,
  initialWindowMetrics,
} from "react-native-safe-area-context";

import { colors } from "@/styles/tokens";

import { SessionProvider } from "./session-provider";

/**
 * Composition of every application-wide provider.
 *
 * It lives here rather than in `src/app/_layout.tsx` so the routing layer stays
 * free of logic (rule R1), and so tests can mount the exact same tree through
 * `test/render.tsx`.
 */

SplashScreen.preventAutoHideAsync();

/**
 * Navigation paints its own background under every view and under the
 * translucent tab bar; without a theme it is React Navigation's light default
 * (manager-home MH-09, scenario "Dark behind the tab bar").
 */
const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.canvas,
    card: colors.canvas,
    text: colors.text,
    border: colors.hairline,
  },
};

export type AppProvidersProps = {
  children: ReactNode;
  /**
   * Tests only. In production the default is the real window metrics, which
   * avoid an extra layout frame on startup.
   */
  initialMetrics?: Metrics | null;
};

export function AppProviders({
  children,
  initialMetrics = initialWindowMetrics,
}: AppProvidersProps) {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Manrope_600SemiBold,
    Manrope_700Bold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });

  useEffect(() => {
    // Paints the native window background. Without it, Android flashes white
    // between the splash screen and the first frame.
    SystemUI.setBackgroundColorAsync(colors.canvas);
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView className="flex-1">
      {/*
        Edge-to-edge is on: content draws behind the system bars. To respect the
        edges, call `useSafeAreaInsets()` in the screen. To opt out globally,
        wrap the children in
        <SafeAreaView className="flex-1" edges={["top", "bottom"]}>.
      */}
      <SafeAreaProvider initialMetrics={initialMetrics}>
        {/* Light content on the dark canvas (MA-11). */}
        <StatusBar style="light" />
        <ThemeProvider value={navigationTheme}>
          <SessionProvider>{children}</SessionProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
