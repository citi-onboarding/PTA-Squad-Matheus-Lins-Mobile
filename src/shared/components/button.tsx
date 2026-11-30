import { colors } from "@/styles/tokens";

import { ActivityIndicator, Pressable, Text } from "react-native";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
};

// Colors come from the tokens through utility classes (R6) — no hex here.
const container: Record<ButtonVariant, string> = {
  primary: "bg-primary active:bg-primary-pressed",
  secondary:
    "border border-control-border bg-surface-interactive active:bg-surface",
  ghost: "bg-transparent",
};

const label: Record<ButtonVariant, string> = {
  primary: "text-on-primary",
  secondary: "text-text",
  ghost: "text-text-accent",
};

export function Button({
  label: text,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  testID,
}: ButtonProps) {
  const isInactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      disabled={isInactive}
      onPress={isInactive ? undefined : onPress}
      className={`min-h-12 flex-row items-center justify-center rounded-control px-5 py-3 ${
        container[variant]
      } ${isInactive ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors["on-primary"] : colors.text}
          testID={testID ? `${testID}-loading` : undefined}
        />
      ) : (
        <Text className={`font-medium text-base ${label[variant]}`}>
          {text}
        </Text>
      )}
    </Pressable>
  );
}
