import { ManagerWorkspace } from "../manager-workspace";
import { fireEvent, renderWithProviders, screen } from "@test/render";

type Fixture = {
  state?: "loading" | "empty" | "error" | "offline" | "denied";
  width?: number;
  fieldError?: string;
  notice?: string;
  snapshot?: { cents: number; fetchedAt: string };
  rows?: { label: string; cents: number }[];
  credit?: { limitCents: number; usedCents: number; percent: number };
  history?: { label: string; timestamp: string }[];
  onRetry?: () => void;
  onOpen?: () => void;
  dialogOpen?: boolean;
  onDismiss?: () => void;
};

function show(fixture: Fixture) {
  return renderWithProviders(<ManagerWorkspace {...fixture} />);
}

it("MW-02 exposes labels, selection and feedback to assistive technology", async () => {
  await show({ fieldError: "Informe um valor", notice: "Dados atualizados" });
  expect(screen.getByLabelText("Busca")).toBeOnTheScreen();
  expect(screen.getByText("Informe um valor")).toBeOnTheScreen();
  const tab = screen.getByRole("tab", { name: "Histórico" });
  await fireEvent.press(tab);
  expect(tab).toBeSelected();
  expect(screen.getByText("Dados atualizados")).toBeOnTheScreen();
});

it.each([
  ["loading", /carregando/i],
  ["empty", /nenhum|sem resultados/i],
  ["error", /não foi possível/i],
] as const)(
  "MW-03 labels the %s state without an unavailable retry",
  async (state, message) => {
    await show({ state });
    expect(screen.getByText(message)).toBeOnTheScreen();
    expect(
      screen.queryByRole("button", { name: /tente novamente/i }),
    ).toBeNull();
  },
);

it("MW-03 invokes recovery when supplied", async () => {
  const onRetry = jest.fn();
  await show({ state: "error", onRetry });
  await fireEvent.press(
    screen.getByRole("button", { name: /tente novamente/i }),
  );
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it.each([390, 844])(
  "MW-04 preserves labels, BRL and actions at %i logical px",
  async (width) => {
    const onOpen = jest.fn();
    await show({
      width,
      rows: [{ label: "Valor em aberto", cents: 3500000 }],
      onOpen,
    });
    expect(screen.getByText("Valor em aberto")).toBeOnTheScreen();
    expect(screen.getByText(/35\.000,00/)).toBeOnTheScreen();
    await fireEvent.press(
      screen.getByRole("button", { name: /abrir registro/i }),
    );
    expect(onOpen).toHaveBeenCalledTimes(1);
  },
);

it("MW-01/MW-04 labels status and presents actual credit usage and timestamps", async () => {
  await show({
    credit: { limitCents: 10000, usedCents: 12500, percent: 125 },
    history: [{ label: "Bloqueado", timestamp: "28/11/2026" }],
  });
  expect(screen.getByText("Bloqueado")).toBeOnTheScreen();
  expect(screen.getByText(/125%/)).toBeOnTheScreen();
  expect(screen.getByText(/125,00/)).toBeOnTheScreen();
  expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({
    now: 100,
  });
  expect(screen.getByText("28/11/2026")).toBeOnTheScreen();
});

it("MW-03/MW-05 identifies offline with a previous snapshot", async () => {
  await show({
    state: "offline",
    snapshot: { cents: 3500000, fetchedAt: "28/11/2026 09:00" },
  });
  expect(screen.getByText(/sem conexão/i)).toBeOnTheScreen();
  expect(screen.getByText(/35\.000,00/)).toBeOnTheScreen();
  expect(screen.getByText(/28\/11\/2026 09:00/)).toBeOnTheScreen();
});

it("MW-05 omits values and timestamps without a previous snapshot", async () => {
  await show({ state: "offline" });
  expect(screen.getByText(/sem conexão/i)).toBeOnTheScreen();
  expect(screen.queryByText(/R\$|\d{2}\/\d{2}\/\d{4}|\d{2}:\d{2}/)).toBeNull();
});

it("MW-03/MW-05 explains management-only access and hides protected records", async () => {
  await show({
    state: "denied",
    rows: [{ label: "Registro protegido", cents: 1500 }],
  });
  expect(
    screen.getByText(/acesso.*gerência|gerência.*acesso/i),
  ).toBeOnTheScreen();
  expect(screen.queryByText("Registro protegido")).toBeNull();
  expect(screen.queryByRole("button", { name: /abrir registro/i })).toBeNull();
});

it("MW-06 handles modal system dismissal through the native request-close event", async () => {
  const onDismiss = jest.fn();
  const { root } = await show({ dialogOpen: true, onDismiss });
  const close = screen.getByRole("button", { name: "Fechar" });
  expect(close).toBeOnTheScreen();
  const [modal] =
    root?.queryAll((node) => typeof node.props.onRequestClose === "function") ??
    [];
  expect(modal).toBeDefined();
  await fireEvent(modal!, "requestClose");
  expect(onDismiss).toHaveBeenCalledTimes(1);
});
