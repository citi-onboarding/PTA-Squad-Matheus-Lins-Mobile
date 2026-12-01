import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSession } from "@/providers";
import { Card } from "@/shared/components";

import { HOME_COPY } from "../copy";

/**
 * The manager's home (US-016): the structure of the weekly indicators. Until
 * Sprint 3 brings data, each card states that it is empty and never shows a
 * number (MH-02).
 */
export function HomeScreen() {
  const { user } = useSession();
  const firstName = user?.name.trim().split(/\s+/)[0] ?? "";

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <ScrollView contentContainerClassName="gap-5 px-4 py-4">
        <View className="gap-1">
          <Text
            accessibilityRole="header"
            className="font-title text-3xl tracking-tight text-text"
          >
            Olá, {firstName}
          </Text>
          <Text className="font-heading text-lg text-text-secondary">
            {HOME_COPY.period}
          </Text>
        </View>
        {HOME_COPY.cards.map((title) => (
          <Card key={title}>
            <Text className="font-heading text-lg text-text">{title}</Text>
            <Text className="font-sans text-text-secondary">
              {HOME_COPY.emptyCard}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
