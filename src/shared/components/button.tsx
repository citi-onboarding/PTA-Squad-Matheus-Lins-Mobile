import { ActivityIndicator, Pressable, Text } from "react-native";
import Animated from "react-native-reanimated";

import { usePressScale } from "@/shared/motion";
import { colors } from "@/styles/tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export type ButtonProps = {
  label: string;
  accessibilityLabel?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
};

// Colors come from the tokens through utility classes (R6) — no hex here.
// Midnight Radiance 2: a pill with a press scale (DESIGN.md § Buttons).
const container: Record<ButtonVariant, string> = {
  primary: "bg-primary active:bg-primary-pressed",
  secondary:
    "border border-control-border bg-glass-top active:bg-surface-interactive",
  ghost: "bg-transparent",
};

const label: Record<ButtonVariant, string> = {
  primary: "text-on-primary",
  secondary: "text-text",
  ghost: "text-text-accent",
};

export function Button({
  label: text,
  accessibilityLabel = text,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  testID,
}: ButtonProps) {
  const isInactive = disabled || loading;
  const press = usePressScale();

  return (
    <Animated.View style={press.style}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: isInactive, busy: loading }}
        disabled={isInactive}
        onPress={isInactive ? undefined : onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        className={`min-h-12 flex-row items-center justify-center rounded-button px-5 py-3 ${
          container[variant]
        } ${isInactive ? "opacity-50" : ""}`}
      >
        {loading ? (
          <ActivityIndicator
            color={variant === "primary" ? colors["on-primary"] : colors.text}
            testID={testID ? `${testID}-loading` : undefined}
          />
        ) : (
          <Text className={`font-bold text-base ${label[variant]}`}>
            {text}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
