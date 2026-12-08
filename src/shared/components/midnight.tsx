import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import Animated from "react-native-reanimated";

import { rise, titleIn } from "@/shared/motion";

/**
 * Midnight Radiance 2 mobile building blocks (`DESIGN.md`, design D7): the
 * screen header, the glass cards, and the hero card. Entrances animate only
 * opacity and transform, once on mount, and follow reduced motion.
 */

/** Tabular figures for amounts and counts (MH-09). */
export const TABULAR = { fontVariant: ["tabular-nums" as const] };

export function ScreenHeader({
  title,
  subtitle,
  meta,
  action,
}: {
  title: string;
  subtitle?: string;
  /** For example the fetch time, read by screen readers (MH-09). */
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <View className="gap-3 border-b border-hairline pb-4">
      <Animated.View entering={titleIn} className="gap-1">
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
      {(meta || action) && (
        <View className="flex-row flex-wrap items-center justify-between gap-3">
          {meta ? (
            <Text className="shrink font-sans text-sm text-text-accent">
              {meta}
            </Text>
          ) : (
            <View />
          )}
          {action}
        </View>
      )}
    </View>
  );
}

/** The glass surface of every Midnight Radiance 2 card and panel. */
export const GLASS_SURFACE =
  "rounded-card-compact border border-hairline bg-glass-top p-4";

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={hint}
          onPress={onActivate}
          className={`min-h-12 active:bg-surface-interactive ${GLASS}`}
        >
          {children}
        </Pressable>
      ) : (
        <View className={GLASS}>{children}</View>
      )}
    </Animated.View>
  );
}

/** The highlighted card of the main number, ringed in the primary tint. */
export function HeroCard({
  index,
  children,
}: {
  index: number;
  children: ReactNode;
}) {
  return (
    <Animated.View entering={rise(index)}>
      <View className="gap-2 rounded-card-compact border border-primary-ring bg-primary-tint p-5">
        {children}
      </View>
    </Animated.View>
  );
}

/** The large number of a card: KPI typography with tabular figures. */
export function KpiValue({ children }: { children: string }) {
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={TABULAR}
      className="font-numeric text-kpi tracking-tight text-text"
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
