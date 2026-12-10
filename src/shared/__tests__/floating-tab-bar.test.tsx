import { TEST_METRICS } from "@test/render";
import { renderHook } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { PixelRatio } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import {
  FLOATING_TAB_BAR,
  useTabBarBottom,
  useTabBarClearance,
  useTabBarHeight,
} from "@/shared/floating-tab-bar";

/** manager-home MH-10: the floating bar's sizes on a device with a 34 px home indicator. */

function withSafeArea({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={TEST_METRICS}>
      {children}
    </SafeAreaProvider>
  );
}

const sizes = async () =>
  (
    await renderHook(
      () => ({
        bottom: useTabBarBottom(),
        height: useTabBarHeight(),
        clearance: useTabBarClearance(),
      }),
      { wrapper: withSafeArea },
    )
  ).result.current;

afterEach(() => jest.restoreAllMocks());

describe("floating tab bar sizes (MH-10)", () => {
  it("floats 12 px above the bottom safe area", async () => {
    expect((await sizes()).bottom).toBe(
      TEST_METRICS.insets.bottom + FLOATING_TAB_BAR.GAP,
    );
  });

  it("keeps its 64 px height at the default font size", async () => {
    jest.spyOn(PixelRatio, "getFontScale").mockReturnValue(1);

    expect((await sizes()).height).toBe(FLOATING_TAB_BAR.HEIGHT);
  });

  it("grows with the font scale, and the screens' room grows with it", async () => {
    jest.spyOn(PixelRatio, "getFontScale").mockReturnValue(2);

    const { height, bottom, clearance } = await sizes();
    expect(height).toBeGreaterThan(FLOATING_TAB_BAR.HEIGHT);
    expect(clearance).toBeGreaterThanOrEqual(height + bottom);
  });
});
