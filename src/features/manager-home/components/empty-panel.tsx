import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * A tab that has no content yet in this sprint (MH-03). The spacing sits on an
 * inner view: on web the safe-area view's inline padding overrides classes.
 */
export function EmptyPanel({ title, text }: { title: string; text: string }) {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <View className="gap-2 px-4 py-4">
        <Text
          accessibilityRole="header"
          className="font-title text-2xl text-text"
        >
          {title}
        </Text>
        <View>
          <Text className="font-sans text-text-secondary">{text}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
