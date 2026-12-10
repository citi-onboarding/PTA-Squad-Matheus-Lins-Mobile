import { fireEvent, renderWithProviders, screen } from "@test/render";
import { animatedScaleOf, classesOf, holdPress, hostNodes } from "@test/tree";

import { Alert, Input, StatusBadge, Toast } from "../workspace-controls";
import { Card } from "../workspace-records";

it("exposes an interactive card as an accessible action", async () => {
  const onActivate = jest.fn();
  const props = { onActivate };
  await renderWithProviders(
    <Card {...props}>
      <StatusBadge label="Abrir detalhes" />
    </Card>,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Abrir detalhes" }));
  expect(onActivate).toHaveBeenCalledTimes(1);
});

it("announces an error toast and allows dismissal", async () => {
  const onDismiss = jest.fn();
  const props = { tone: "error" as const, onDismiss };
  await renderWithProviders(
    <Toast message="Falha na atualização" {...props} />,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Falha na atualização");
  await fireEvent.press(
    screen.getByRole("button", { name: "Dispensar aviso" }),
  );
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

it.each(["warning", "neutral"] as const)(
  "presents a %s banner with non-error semantics",
  async (tone) => {
    const props = { tone };
    await renderWithProviders(<Alert {...props}>Aviso do portal</Alert>);
    expect(screen.getByText("Aviso do portal")).toBeOnTheScreen();
    expect(screen.queryByRole("alert")).toBeNull();
  },
);

it("uses the semantic error palette for an explicitly supplied badge tone", async () => {
  const props = { tone: "error" as const };
  await renderWithProviders(<StatusBadge label="Bloqueado" {...props} />);
  expect(screen.getByText("Bloqueado").props.className).toContain(
    "bg-error-surface",
  );
});

it("supports disabled and read-only inputs with independent help", async () => {
  const disabled = { disabled: true };
  const readOnly = { readOnly: true, hint: "Valor fornecido pelo ERP" };
  await renderWithProviders(
    <>
      <Input label="Bloqueado" {...disabled} />
      <Input label="Valor" {...readOnly} />
    </>,
  );
  expect(screen.getByLabelText("Bloqueado")).toBeDisabled();
  const field = screen.getByLabelText("Valor");
  expect(field).toHaveProp("editable", false);
  expect(field).toHaveProp("accessibilityHint", "Valor fornecido pelo ERP");
});

// Midnight Radiance 2: the hairline is never the only boundary of something
// tappable (DESIGN.md § Card).
it("bounds an interactive card with the control border and shrinks it to 0.98 while pressed", async () => {
  const props = { onActivate: jest.fn() };
  await renderWithProviders(
    <Card {...props}>
      <StatusBadge label="Abrir detalhes" />
    </Card>,
  );
  const card = screen.getByRole("button", { name: "Abrir detalhes" });
  expect(classesOf(card)).toContain("border-control-border");
  expect(classesOf(card)).not.toContain("border-hairline");

  await holdPress(card);

  expect(
    animatedScaleOf(screen.getByRole("button", { name: "Abrir detalhes" })),
  ).toBe(0.98);
});

// manager-auth MA-11, scenario "Focused field".
it("fills an input with canvas-secondary and rings it in yellow while focused", async () => {
  await renderWithProviders(<Input label="E-mail" />);
  const ringed = () =>
    hostNodes().filter((node) =>
      classesOf(node).includes("border-primary-ring"),
    );
  expect(
    hostNodes().some(
      (node) =>
        classesOf(node).includes("bg-canvas-secondary") &&
        classesOf(node).includes("border-control-border"),
    ),
  ).toBe(true);
  expect(ringed()).toHaveLength(0);

  await fireEvent(screen.getByLabelText("E-mail"), "focus");
  expect(ringed()).toHaveLength(1);

  await fireEvent(screen.getByLabelText("E-mail"), "blur");
  expect(ringed()).toHaveLength(0);
});
