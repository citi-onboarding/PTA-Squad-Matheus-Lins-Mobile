import { PlatformPressable } from "expo-router/react-navigation";
import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";
import {
  type ColorValue,
  PixelRatio,
  Platform,
  StyleSheet,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import tokens, { colors, radius } from "@/styles/tokens";

/**
 * The floating tab bar of the signed-in app (manager-home MH-10): a pill
 * `HEIGHT` tall, `SIDE` from each screen side and `GAP` above the bottom
 * safe area. Screens that scroll end with `useTabBarClearance()` of room, so
 * their last item stays above the bar.
 */
export const FLOATING_TAB_BAR = { HEIGHT: 64, SIDE: 16, GAP: 12 } as const;

const PILL = Number.parseInt(radius.pill, 10);

/** Distance from the screen bottom to the bar's bottom edge. */
export function useTabBarBottom(): number {
  return useSafeAreaInsets().bottom + FLOATING_TAB_BAR.GAP;
}

/** Extra height for each step of font scale, so larger labels stay inside. */
const LABEL_GROWTH = 14;

/** The bar's height: 64 px, taller when the device font scale is larger. */
export function useTabBarHeight(): number {
  const growth = Math.max(0, PixelRatio.getFontScale() - 1) * LABEL_GROWTH;
  return FLOATING_TAB_BAR.HEIGHT + Math.round(growth);
}

/** Bottom room a scrolling screen leaves for the bar, plus a 16 px breath. */
export function useTabBarClearance(): number {
  return useTabBarBottom() + useTabBarHeight() + 16;
}

// Icons get only color and size: on web an SVG turns unknown props such as
// `focused` into invalid DOM attributes.
export const tabIcon = (Icon: LucideIcon) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Icon color={color} size={size} />;
  };

/** The default tab button with a pill background behind the selected tab. */
export function PillTabButton(props: ComponentProps<typeof PlatformPressable>) {
  return (
    <PlatformPressable {...props} style={[props.style, styles.pillButton]} />
  );
}

// DESIGN.md floating surface: iOS shadow, Android elevation, web box shadow,
// all from tokens.
const floatingShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors["canvas-deep"],
      shadowOpacity: 0.5,
      shadowOffset: { width: 0, height: 12 },
      shadowRadius: 24,
    },
    android: { elevation: 12 },
    web: { boxShadow: tokens.elevation.floating },
    default: {},
  }) ?? {};

export const floatingTabBarStyles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: FLOATING_TAB_BAR.SIDE,
    right: FLOATING_TAB_BAR.SIDE,
    // The library also sets logical start/end to 0, which win on web.
    start: FLOATING_TAB_BAR.SIDE,
    end: FLOATING_TAB_BAR.SIDE,
    height: FLOATING_TAB_BAR.HEIGHT,
    paddingHorizontal: 6,
    paddingTop: 0,
    paddingBottom: 0,
    borderRadius: PILL,
    borderWidth: 1,
    borderTopWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors["glass-strong"],
    ...floatingShadow,
  },
  item: { minHeight: 48, marginVertical: 6 },
});

const styles = StyleSheet.create({ pillButton: { borderRadius: PILL } });
