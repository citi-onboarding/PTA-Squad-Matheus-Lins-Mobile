import {
  Easing,
  FadeIn,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { motion } from "@/styles/tokens";

/**
 * Midnight Radiance 2 motion (`DESIGN.md` § Motion, design D6). Durations come
 * from `tokens.motion`; entrances animate only opacity and transform, play on
 * mount, and follow the operating system's reduced-motion setting.
 */

type MotionRole = keyof typeof motion;

const STAGGER_STEP_MS = 55;
const STAGGER_CAP = 10;

/** A `tokens.motion` duration in milliseconds. */
export function motionDuration(role: MotionRole) {
  const { duration } = motion[role];
  return duration.endsWith("ms")
    ? Number.parseFloat(duration)
    : Number.parseFloat(duration) * 1000;
}

/** The entrance delay of the item at `index`, capped at the tenth item. */
export function staggerDelay(index: number) {
  return Math.min(Math.max(index, 0), STAGGER_CAP) * STAGGER_STEP_MS;
}

/** `easing.standard`: cubic-bezier(.2, .8, .2, 1). */
const standard = Easing.bezier(0.2, 0.8, 0.2, 1);

/** The screen title fades in. */
export const titleIn = FadeIn.duration(motionDuration("enter-title"))
  .easing(standard)
  .reduceMotion(ReduceMotion.System);

/** Cards and list items rise into place, one after the other. */
export function rise(index: number) {
  return FadeInDown.duration(motionDuration("enter"))
    .delay(staggerDelay(index))
    .easing(standard)
    .reduceMotion(ReduceMotion.System);
}

/** Press feedback that scales the element; it stays at rest under reduced motion. */
export function usePressScale(pressedScale = 0.97) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const to = (value: number) => {
    if (reduceMotion) return;
    scale.set(
      withTiming(value, {
        duration: motionDuration("press"),
        easing: standard,
      }),
    );
  };
  return {
    style,
    onPressIn: () => to(pressedScale),
    onPressOut: () => to(1),
  };
}
