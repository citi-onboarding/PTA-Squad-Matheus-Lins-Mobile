import * as SplashScreen from "expo-splash-screen";
import { useTheme } from "expo-router";
import * as SystemUI from "expo-system-ui";
import { Text } from "react-native";

import { TEST_METRICS, render, screen, waitFor } from "@test/render";

import { AppProviders } from "../app-providers";

/**
 * This test is shallow on purpose: it does not verify product behaviour, it
 * verifies that the provider tree mounts. That is what catches a broken or
 * missing provider before the whole app boots to a black screen.
 *
 * It uses the plain `render` rather than `renderWithProviders` because
 * `AppProviders` itself is the subject under test.
 */

function mount() {
  return render(
    <AppProviders initialMetrics={TEST_METRICS}>
      <Text>content</Text>
    </AppProviders>,
  );
}

describe("AppProviders", () => {
  it("renders the children once the fonts have loaded", async () => {
    await mount();

    await waitFor(() => expect(screen.getByText("content")).toBeOnTheScreen());
  });

  it("paints the native background with the background token", async () => {
    await mount();

    await waitFor(() =>
      expect(SystemUI.setBackgroundColorAsync).toHaveBeenCalledWith("#15072B"),
    );
  });

  // manager-home MH-09, scenario "Dark behind the tab bar": navigation paints
  // its own background under the translucent tab bar and every view.
  it("gives navigation the dark canvas as its background", async () => {
    function NavigationColors() {
      const { dark, colors } = useTheme();
      return (
        <Text>{`${String(dark)} ${String(colors.background)} ${String(colors.card)}`}</Text>
      );
    }
    await render(
      <AppProviders initialMetrics={TEST_METRICS}>
        <NavigationColors />
      </AppProviders>,
    );

    expect(await screen.findByText("true #15072B #15072B")).toBeOnTheScreen();
  });

  it("hides the splash screen once the fonts have loaded", async () => {
    await mount();

    await waitFor(() => expect(SplashScreen.hideAsync).toHaveBeenCalled());
  });
});
