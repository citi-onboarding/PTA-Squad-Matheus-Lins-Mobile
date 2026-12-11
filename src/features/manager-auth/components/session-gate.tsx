import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSession } from "@/providers";
import { Button, LoadingIndicator } from "@/shared/components";

/**
 * What the app shows before navigation can decide (MA-05, MA-06): a labelled
 * loading state while the stored session is checked, and a no-connection
 * screen that keeps the session when the backend cannot be reached.
 */
export function SessionGate({
  children,
  renderOffline,
}: {
  children: ReactNode;
  renderOffline?: (fallback: ReactNode) => ReactNode;
}) {
  const { status, retry, canReadOfflineAlerts } = useSession();

  if (status === "checking") {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas">
        <LoadingIndicator />
      </SafeAreaView>
    );
  }

  if (status === "offline") {
    const fallback = (
      <SafeAreaView className="flex-1 justify-center bg-canvas">
        {/* Spacing on an inner view: on web the safe-area padding wins. */}
        <View className="gap-4 px-4">
          <View className="gap-2">
            <Text
              accessibilityRole="header"
              className="font-display text-display-mobile tracking-tight text-text"
            >
              Sem conexão
            </Text>
            <Text className="font-sans text-text-secondary">
              Verifique sua internet e tente novamente.
            </Text>
          </View>
          <Button label="Tentar novamente" onPress={retry} />
        </View>
      </SafeAreaView>
    );
    return canReadOfflineAlerts && renderOffline
      ? renderOffline(fallback)
      : fallback;
  }

  return <>{children}</>;
}
