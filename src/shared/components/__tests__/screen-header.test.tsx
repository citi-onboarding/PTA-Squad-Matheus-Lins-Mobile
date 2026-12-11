import { StyleSheet, type ViewStyle } from "react-native";
import { renderWithProviders, screen } from "@test/render";

import { colors } from "@/styles/tokens";

import { ScreenHeader } from "../midnight";

/**
 * F17 review fix: NativeWind classes produce no style under Jest, and on
 * Android `border-b border-hairline` framed the whole heading area. The
 * divider is therefore an explicit style that tests can read.
 */

/** The nearest ancestor of the heading that draws a border, if any. */
function framedAncestor(title: string): ViewStyle | undefined {
  let node = screen.getByRole("header", { name: title }).parent;
  for (let depth = 0; node && depth < 4; depth += 1) {
    const style = StyleSheet.flatten(node.props.style) as ViewStyle | undefined;
    if (
      style &&
      ["borderWidth", "borderBottomWidth", "borderTopWidth"].some(
        (key) => key in style,
      )
    )
      return style;
    node = node.parent;
  }
  return undefined;
}

describe("F17 / US-017 tab headers keep a single bottom divider", () => {
  it("draws a hairline divider only below the heading area", async () => {
    await renderWithProviders(
      <ScreenHeader title="Avisos" caption="Olá, Fernanda" />,
    );

    const style = framedAncestor("Avisos");
    expect(style).toBeDefined();
    expect(style?.borderBottomWidth).toBeGreaterThan(0);
    expect(style?.borderBottomColor ?? style?.borderColor).toBe(
      colors.hairline,
    );
    expect(style?.borderTopWidth).toBe(0);
    expect(style?.borderLeftWidth).toBe(0);
    expect(style?.borderRightWidth).toBe(0);
  });
});
