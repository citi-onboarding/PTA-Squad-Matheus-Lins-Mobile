/**
 * The operating system's reduced-motion setting, which Reanimated reads from
 * the device. `test/setup.ts` routes `useReducedMotion` here; a test turns it
 * on with `setReducedMotion(true)`, and it is off again after each test.
 */

let reduced = false;

export function setReducedMotion(value: boolean) {
  reduced = value;
}

export function isReducedMotion() {
  return reduced;
}
