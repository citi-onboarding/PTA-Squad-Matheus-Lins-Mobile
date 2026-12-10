import { CircleAlert, CircleCheck, Info, Search, X } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Modal as NativeModal,
  Platform,
  Pressable,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/styles/tokens";

import { Button } from "./button";

type EntryProps = Pick<
  TextInputProps,
  | "value"
  | "onChangeText"
  | "secureTextEntry"
  | "keyboardType"
  | "autoCapitalize"
  | "autoComplete"
>;

export function Input({
  label,
  error,
  leadingIcon,
  disabled,
  readOnly,
  hint,
  ...entry
}: {
  label: string;
  error?: string;
  leadingIcon?: "search";
  disabled?: boolean;
  readOnly?: boolean;
  hint?: string;
} & EntryProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View className="gap-2">
      <Text className="font-medium text-text">{label}</Text>
      {/* The yellow ring is drawn outside the field only while it is focused (MA-11). */}
      <View
        className={`rounded-control-v2 border-2 ${
          focused ? "border-primary-ring" : "border-transparent"
        }`}
      >
        <View
          className={`flex-row items-center gap-3 rounded-control-v2 border bg-canvas-secondary px-3 ${
            focused ? "border-focus" : "border-control-border"
          }`}
        >
          {leadingIcon && (
            <Search
              size={16}
              color={colors["text-accent"]}
              accessible={false}
            />
          )}
          <TextInput
            {...entry}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            accessibilityLabel={label}
            accessibilityHint={
              [hint, error].filter(Boolean).join(". ") || undefined
            }
            accessibilityState={{ disabled }}
            editable={!disabled && !readOnly}
            placeholderTextColor={colors["text-secondary"]}
            className="min-h-12 min-w-0 flex-1 py-2 font-sans text-text"
          />
        </View>
      </View>
      {hint && <Text className="font-sans text-text-secondary">{hint}</Text>}
      {error && <Alert>{error}</Alert>}
    </View>
  );
}

const feedbackStyles = {
  error: { surface: "border-error bg-error-surface", text: "text-error" },
  warning: {
    surface: "border-warning bg-warning-surface",
    text: "text-warning",
  },
  neutral: {
    surface: "border-control-border bg-neutral-surface",
    text: "text-neutral",
  },
  success: {
    surface: "border-success bg-success-surface",
    text: "text-success",
  },
  info: { surface: "border-info bg-info-surface", text: "text-info" },
};

type BannerTone = "error" | "warning" | "neutral";
type ToastTone = "error" | "success";

/**
 * A banner (Midnight Radiance 2, `banner` radius). Errors are announced as
 * alerts; `announce` does the same for another tone, such as the offline
 * warning of the manager home (MH-09).
 */
export function Alert({
  children,
  tone = "error",
  announce = tone === "error",
}: {
  children: string;
  tone?: BannerTone;
  announce?: boolean;
}) {
  const Icon = tone === "neutral" ? Info : CircleAlert;
  const style = feedbackStyles[tone];
  return (
    <View
      className={`flex-row items-center gap-2 rounded-banner border p-3 ${style.surface}`}
    >
      <Icon size={16} color={colors[tone]} accessible={false} />
      <Text
        accessibilityRole={announce ? "alert" : undefined}
        accessibilityLiveRegion={announce ? "polite" : undefined}
        className={`shrink font-sans ${style.text}`}
      >
        {children}
      </Text>
    </View>
  );
}

export function Toast({
  message,
  tone = "success",
  onDismiss,
}: {
  message?: string;
  tone?: ToastTone;
  onDismiss?: () => void;
}) {
  useEffect(() => {
    if (message && Platform.OS === "ios")
      AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
  if (!message) return null;
  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  const style = feedbackStyles[tone];
  return (
    <View
      className={`flex-row items-center gap-2 rounded-control p-3 ${style.surface}`}
    >
      <Icon size={16} color={colors[tone]} accessible={false} />
      <Text
        accessibilityRole={tone === "error" ? "alert" : undefined}
        accessibilityLiveRegion={tone === "error" ? "assertive" : "polite"}
        className={`shrink font-sans ${style.text}`}
      >
        {message}
      </Text>
      {onDismiss && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dispensar aviso"
          onPress={onDismiss}
          className="h-12 w-12 items-center justify-center"
        >
          <X size={16} accessible={false} color={colors[tone]} />
        </Pressable>
      )}
    </View>
  );
}

export function LoadingIndicator() {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Carregando"
      accessibilityState={{ busy: true }}
      className="flex-row items-center gap-2"
    >
      <ActivityIndicator color={colors.primary} />
      <Text className="font-sans text-text-secondary">Carregando…</Text>
    </View>
  );
}

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: keyof typeof feedbackStyles;
}) {
  const style = feedbackStyles[tone];
  return (
    <Text
      className={`self-start rounded-badge px-2 py-1 font-medium ${style.surface} ${style.text}`}
    >
      {label}
    </Text>
  );
}

export function Tabs({
  sections,
}: {
  sections: { label: string; content: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  return (
    <View className="gap-3">
      <View accessibilityRole="tablist" className="flex-row flex-wrap gap-2">
        {sections.map(({ label }, index) => (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: selected === index }}
            onPress={() => setSelected(index)}
            className={
              selected === index
                ? "min-h-12 justify-center border-b-2 border-primary px-3"
                : "min-h-12 justify-center px-3"
            }
          >
            <Text
              className={
                selected === index
                  ? "font-medium text-primary"
                  : "font-medium text-text-secondary"
              }
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {sections[selected]?.content}
    </View>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <NativeModal
      transparent
      visible
      animationType="none"
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 justify-center bg-overlay p-4">
        <View
          accessibilityViewIsModal
          className="gap-4 rounded-dialog border border-control-border bg-surface p-4"
        >
          <Text
            accessibilityRole="header"
            className="font-heading text-xl text-text"
          >
            {title}
          </Text>
          {children}
          <Button label="Fechar" variant="secondary" onPress={onClose} />
        </View>
      </SafeAreaView>
    </NativeModal>
  );
}
