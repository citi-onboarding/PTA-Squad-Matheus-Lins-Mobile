import { fireEvent, renderWithProviders, screen } from "@test/render";
import { classesOf } from "@test/tree";

import { Button } from "../button";

describe("Button", () => {
  it("shows the label and fires onPress", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Save" onPress={onPress} testID="btn" />,
    );

    expect(screen.getByText("Save")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not fire onPress while disabled", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Save" onPress={onPress} disabled testID="btn" />,
    );

    fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId("btn")).toBeDisabled();
  });

  it("swaps the label for a spinner while loading", async () => {
    await renderWithProviders(<Button label="Save" loading testID="btn" />);

    expect(screen.queryByText("Save")).not.toBeOnTheScreen();
    expect(screen.getByTestId("btn-loading")).toBeOnTheScreen();
  });

  it("marks the button as busy while loading", async () => {
    await renderWithProviders(<Button label="Save" loading testID="btn" />);

    expect(screen.getByTestId("btn")).toBeBusy();
    expect(screen.getByTestId("btn")).toBeDisabled();
  });
});

describe("MW-02 busy action", () => {
  it("retains the accessible name and prevents repeat activation", async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Button label="Atualizar" onPress={onPress} loading />,
    );

    expect(
      screen.queryByRole("button", { name: "Atualizar" }),
    ).toBeOnTheScreen();
    const action = screen.getByRole("button", { name: "Atualizar" });
    expect(action).toBeBusy();
    fireEvent.press(action);

    expect(onPress).not.toHaveBeenCalled();
  });
});

// Midnight Radiance 2: the hairline is never the only boundary of something
// tappable (manager-home MH-09, scenario "Tappable boundaries").
it("bounds the secondary button with the control border", async () => {
  await renderWithProviders(<Button label="Atualizar" variant="secondary" />);

  const button = screen.getByRole("button", { name: "Atualizar" });
  expect(classesOf(button)).toContain("border-control-border");
  expect(classesOf(button)).not.toContain("border-hairline");
});
