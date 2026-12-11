import { cleanup } from "@testing-library/react-native";
import {
  MANAGER,
  callsTo,
  meResponse,
  networkFailure,
  problemResponse,
} from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { deferred, serveApi } from "@test/mocks/indicators";
import {
  ROUTE_TEST_TIMEOUT_MS,
  act,
  fireEvent,
  getTab,
  renderApp,
  renderAppSignedIn,
  screen,
  waitFor,
} from "@test/router";

import { sessionToken } from "@/services/storage";

jest.setTimeout(ROUTE_TEST_TIMEOUT_MS);

const fetchMock = mockFetch();
const CONTRACTS = "/contract-notices";
const ORDERS = "/alerts/awaiting-finance";
const HANDLED = "/contract-notices/17/handled";
const CONTRACT = {
  contractId: 17,
  number: "CT-17",
  customerCode: "C17",
  customerName: "Cliente de contrato",
  endDate: "2026-12-30",
  noticeDeadline: "2026-12-09",
  status: "NOTICE_OVERDUE",
};
const ORDER = {
  orderId: 21,
  customerName: "Cliente de pedido",
  sellerName: "Vendedor de teste",
  totalCents: 123456,
  forwardedAt: "2026-12-07T15:00:00.000Z",
  businessDaysWaiting: 3,
};

function serveAlerts() {
  serveApi(fetchMock, {
    [CONTRACTS]: jsonResponse({ items: [CONTRACT] }),
    [ORDERS]: jsonResponse({ items: [ORDER] }),
  });
}

const tab = () => getTab("Avisos");
const handle = () =>
  screen.getByRole("button", { name: /^Marcar como tratado/ });
const refresh = () => screen.getByRole("button", { name: "Atualizar" });
const updatedAt = () => screen.getByText(/Atualizado às \d{2}:\d{2}/);

async function openAlerts() {
  await renderAppSignedIn(fetchMock);
  await fireEvent.press(tab());
}

describe("F17 / US-017 manager alerts", () => {
  it("shows both alert sections and their combined tab count (RN-08, RN-11, RN-12, RN-13)", async () => {
    serveAlerts();
    await openAlerts();

    expect(await screen.findByText(CONTRACT.customerName)).toBeOnTheScreen();
    expect(screen.getByText("Contratos")).toBeOnTheScreen();
    expect(screen.getByText("Pedidos")).toBeOnTheScreen();
    expect(screen.getByText(/09\/12\/2026/)).toBeOnTheScreen();
    expect(screen.getByText(/Prazo vencido/i)).toBeOnTheScreen();
    expect(screen.getByText(ORDER.customerName)).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(ORDER.sellerName))).toBeOnTheScreen();
    expect(screen.getByText("R$ 1.234,56")).toBeOnTheScreen();
    expect(screen.getByText(/3 dias úteis/)).toBeOnTheScreen();
    expect(screen.getByLabelText("Avisos (2)")).toBeSelected();
  });

  it("shows the combined count on the Avisos tab before Avisos is opened (RN-08)", async () => {
    serveAlerts();
    await renderAppSignedIn(fetchMock);

    expect(screen.getByLabelText(/^Início/)).toBeSelected();
    expect(await screen.findByLabelText("Avisos (2)")).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Início/)).toBeSelected();
  });

  it("shows loading and then Nenhum aviso agora for two empty feeds", async () => {
    const contracts = deferred();
    serveApi(fetchMock, {
      [CONTRACTS]: contracts.promise,
      [ORDERS]: jsonResponse({ items: [] }),
    });
    await openAlerts();

    expect(screen.getByText(/Carregando avisos/i)).toBeOnTheScreen();
    contracts.release(jsonResponse({ items: [] }));
    expect(await screen.findByText("Nenhum aviso agora")).toBeOnTheScreen();
  });

  it("removes a contract and updates the count only after confirmed handling (RN-11)", async () => {
    const handling = deferred();
    serveApi(fetchMock, {
      [CONTRACTS]: jsonResponse({ items: [CONTRACT] }),
      [ORDERS]: jsonResponse({ items: [ORDER] }),
      [HANDLED]: handling.promise,
    });
    await openAlerts();
    await screen.findByText(CONTRACT.customerName);

    await fireEvent.press(handle());
    expect(screen.getByText(CONTRACT.customerName)).toBeOnTheScreen();
    expect(screen.getByLabelText("Avisos (2)")).toBeOnTheScreen();
    expect(callsTo(fetchMock, HANDLED)[0]?.[1].method).toBe("POST");

    handling.release(
      jsonResponse(
        {
          handledBy: { id: MANAGER.id, name: MANAGER.name },
          handledAt: "2026-12-10T15:00:00.000Z",
        },
        { status: 201 },
      ),
    );
    await waitFor(() =>
      expect(screen.queryByText(CONTRACT.customerName)).toBeNull(),
    );
    expect(screen.getByLabelText("Avisos (1)")).toBeOnTheScreen();
  });

  it("retains a notice and makes the action available again after a rejected handling", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: jsonResponse({ items: [CONTRACT] }),
      [ORDERS]: jsonResponse({ items: [ORDER] }),
      [HANDLED]: problemResponse(409),
    });
    await openAlerts();
    await screen.findByText(CONTRACT.customerName);

    await fireEvent.press(handle());
    expect(
      await screen.findByText(/Não foi possível marcar/i),
    ).toBeOnTheScreen();
    expect(screen.getByText(CONTRACT.customerName)).toBeOnTheScreen();
    expect(handle()).toBeEnabled();
  });

  it("reloads both feeds and the count on pull to refresh", async () => {
    serveAlerts();
    await openAlerts();
    await screen.findByText(CONTRACT.customerName);
    serveApi(fetchMock, {
      [CONTRACTS]: jsonResponse({ items: [] }),
      [ORDERS]: jsonResponse({ items: [] }),
    });

    const refreshControl = screen.getByTestId("alerts-refresh");
    await act(async () => {
      await (refreshControl.props.onRefresh as () => unknown)();
    });
    expect(await screen.findByText("Nenhum aviso agora")).toBeOnTheScreen();
    expect(screen.queryByLabelText("Avisos (2)")).toBeNull();
  });

  it("offers an accessible retry when both feeds initially fail", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: problemResponse(500),
      [ORDERS]: problemResponse(500),
    });
    await openAlerts();
    expect(
      await screen.findByText(/Não foi possível carregar os avisos/i),
    ).toBeOnTheScreen();

    serveAlerts();
    await fireEvent.press(refresh());
    expect(await screen.findByText(CONTRACT.customerName)).toBeOnTheScreen();
  });

  it("retains the previous alerts and timestamp on connection loss and disables handling", async () => {
    serveAlerts();
    await openAlerts();
    await screen.findByText(CONTRACT.customerName);
    expect(updatedAt()).toBeOnTheScreen();
    serveApi(fetchMock, {
      [CONTRACTS]: networkFailure(),
      [ORDERS]: networkFailure(),
    });

    await fireEvent.press(refresh());
    expect(await screen.findByText(/Sem conexão/)).toBeOnTheScreen();
    expect(screen.getByText(CONTRACT.customerName)).toBeOnTheScreen();
    expect(updatedAt()).toBeOnTheScreen();
    expect(handle()).toBeDisabled();
  });

  it("restores the same manager's last alerts on an offline restart", async () => {
    serveAlerts();
    await openAlerts();
    await screen.findByText(CONTRACT.customerName);
    await waitFor(() => expect(updatedAt()).toBeOnTheScreen());
    await cleanup();
    serveApi(fetchMock, { "/auth/me": networkFailure() });

    await renderApp();
    expect(await screen.findByText(CONTRACT.customerName)).toBeOnTheScreen();
    expect(screen.getByText(ORDER.customerName)).toBeOnTheScreen();
    expect(updatedAt()).toBeOnTheScreen();
    expect(handle()).toBeDisabled();
  });

  it("does not expose the previous manager's cache to the next session", async () => {
    serveAlerts();
    await openAlerts();
    await screen.findByText(CONTRACT.customerName);

    await fireEvent.press(screen.getByText("Sair"));
    await screen.findByRole("button", { name: "Entrar" });
    await cleanup();
    await sessionToken.set("token-42");
    serveApi(fetchMock, {
      "/auth/me": meResponse({ ...MANAGER, id: 42 }),
      [CONTRACTS]: networkFailure(),
      [ORDERS]: networkFailure(),
    });

    await renderApp();
    await waitFor(() => expect(tab()).toBeOnTheScreen());
    await fireEvent.press(tab());
    expect(await screen.findByText(/Sem conexão/)).toBeOnTheScreen();
    expect(screen.queryByText(CONTRACT.customerName)).toBeNull();
    expect(screen.queryByLabelText("Avisos (2)")).toBeNull();
  });
});
