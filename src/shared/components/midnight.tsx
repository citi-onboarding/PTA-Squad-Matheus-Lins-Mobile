import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { rise, titleIn, usePressScale } from "@/shared/motion";

/**
 * Midnight Radiance 2 mobile building blocks (`DESIGN.md`, design D7): the
 * screen header, the glass cards, and the hero card. Entrances animate only
 * opacity and transform, once on mount, and follow reduced motion.
 */

/** Tabular figures for amounts and counts (MH-09). */
export const TABULAR = { fontVariant: ["tabular-nums" as const] };

export function ScreenHeader({
  title,
  caption,
  subtitle,
  action,
}: {
  title: string;
  /** The line above the title, such as the greeting and fetch time (MH-06). */
  caption?: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View className="gap-3 border-b border-hairline pb-4">
      <Animated.View entering={titleIn} className="gap-1">
        {caption && (
          <Text className="font-sans text-caption text-text-secondary">
            {caption}
          </Text>
        )}
        <Text
          accessibilityRole="header"
          className="font-display text-display-mobile tracking-tight text-text"
        >
          {title}
        </Text>
        {subtitle && (
          <Text className="font-semibold text-base text-text-secondary">
            {subtitle}
          </Text>
        )}
      </Animated.View>
      {action && (
        <View className="flex-row flex-wrap items-center justify-end gap-3">
          {action}
        </View>
      )}
    </View>
  );
}

/** The glass surface of every Midnight Radiance 2 card and panel. */
export const GLASS_SURFACE =
  "rounded-card-compact border border-hairline bg-glass-top p-4";

/**
 * A tappable glass card: bounded by the control border, never by the
 * hairline alone (`DESIGN.md` § Card, MH-09).
 */
export const TAPPABLE_GLASS_SURFACE =
  "min-h-12 rounded-card-compact border border-control-border bg-glass-top p-4 active:bg-surface-interactive";

/** A pressable card that shrinks to 0.98 while pressed (MH-09). */
export function PressableCard({
  children,
  className = "",
  onPress,
  label,
  hint,
}: {
  children: ReactNode;
  className?: string;
  onPress: () => void;
  label?: string;
  hint?: string;
}) {
  const press = usePressScale(0.98);
  return (
    <Animated.View style={press.style}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        onPress={onPress}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        className={`${className} ${TAPPABLE_GLASS_SURFACE}`}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const GLASS = `gap-2 ${GLASS_SURFACE}`;

/** A glass card; with `onActivate` it is a button named `label` (MH-03). */
export function GlassCard({
  index,
  children,
  onActivate,
  label,
  hint,
}: {
  /** Position in the entrance cascade. */
  index: number;
  children: ReactNode;
  onActivate?: () => void;
  /** The button's name for screen readers, instead of its whole content. */
  label?: string;
  hint?: string;
}) {
  return (
    <Animated.View entering={rise(index)}>
      {onActivate ? (
        <PressableCard
          className="gap-2"
          onPress={onActivate}
          label={label}
          hint={hint}
        >
          {children}
        </PressableCard>
      ) : (
        <View className={GLASS}>{children}</View>
      )}
    </Animated.View>
  );
}

/** The single highlighted card: glass with a yellow 30 % border (MH-09). */
export function HeroCard({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  return (
    <Animated.View entering={rise(index)}>
      <View className="gap-2 rounded-card-compact border border-primary/30 bg-glass-top p-5">
        {children}
      </View>
    </Animated.View>
  );
}

/**
 * The large number of a card: KPI typography with tabular figures. The hero
 * number is drawn in `primary`.
 */
export function KpiValue({
  children,
  highlighted = false,
}: {
  children: string;
  highlighted?: boolean;
}) {
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={TABULAR}
      className={`font-numeric text-kpi tracking-tight ${
        highlighted ? "text-primary" : "text-text"
      }`}
    >
      {children}
    </Text>
  );
}

/** A progress line, such as "Buscando…", announced politely. */
export function StatusText({ children }: { children: string }) {
  return (
    <Text
      accessibilityLiveRegion="polite"
      className="font-sans text-sm text-text-secondary"
    >
      {children}
    </Text>
  );
}

export function CardTitle({ children }: { children: string }) {
  return (
    <Text className="font-display-bold text-base text-text">{children}</Text>
  );
}
