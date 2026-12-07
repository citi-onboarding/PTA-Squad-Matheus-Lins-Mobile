import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScreenHeader } from "@/shared/components";

/**
 * A tab that has no content yet (MH-03). The spacing sits on an inner view:
 * on web the safe-area view's inline padding overrides classes.
 */
export function EmptyPanel({ title, text }: { title: string; text: string }) {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <View className="gap-4 px-4 py-4">
        <ScreenHeader title={title} />
        <Text className="font-sans text-text-secondary">{text}</Text>
      </View>
    </SafeAreaView>
  );
}
