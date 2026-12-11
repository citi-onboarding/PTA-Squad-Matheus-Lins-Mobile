import { cleanup } from "@testing-library/react-native";
import { MANAGER, networkFailure, problemResponse } from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  CHURN_RISKS_PATH,
  OVERDUE_CUSTOMERS_PATH,
  WEEKLY_REVENUE_PATH,
  deferred,
  serveApi,
} from "@test/mocks/indicators";
import {
  ROUTE_TEST_TIMEOUT_MS,
  fireEvent,
  renderAppSignedIn,
  screen,
  waitFor,
  within,
} from "@test/router";

/**
 * manager-home MH-02 and MH-03 for the "Avisos" card of the home view, through
 * the real route tree: the card reads the same pending alerts as the Avisos
 * tab (US-017, RN-11, RN-12) and opens it. The portal API is faked at `fetch`.
 */

jest.setTimeout(ROUTE_TEST_TIMEOUT_MS);

const fetchMock = mockFetch();
const CONTRACTS = "/contract-notices";
const ORDERS = "/alerts/awaiting-finance";

const contract = (contractId: number) => ({
  contractId,
  number: `CT-${contractId}`,
  customerCode: `C${contractId}`,
  customerName: `Cliente de contrato ${contractId}`,
  endDate: "2026-12-30",
  noticeDeadline: "2026-12-09",
  status: "NOTICE_OVERDUE",
});

const order = (orderId: number) => ({
  orderId,
  customerName: `Cliente de pedido ${orderId}`,
  sellerName: "Vendedor de teste",
  totalCents: 123456,
  forwardedAt: "2026-12-07T15:00:00.000Z",
  businessDaysWaiting: 3,
});

const items = (list: unknown[]) => jsonResponse({ items: list });

/** The "Avisos" card, told apart from the Avisos tab by its hint. */
const alertsCard = () => screen.getByHintText("Abre a lista de avisos");
const PLACEHOLDER = "Os dados aparecerão aqui em breve.";

describe("Avisos card on the home view (MH-02)", () => {
  // Scenario "Alerts on the home view".
  it("shows the pending alerts read from the portal", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17), contract(18)]),
      [ORDERS]: items([order(21)]),
    });
    await renderAppSignedIn(fetchMock);

    expect(await screen.findByText("2 contratos · 1 pedido")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("3")).toBeOnTheScreen();
  });

  // Scenario "Alerts not loaded yet".
  it("shows only the title while the alerts are being fetched", async () => {
    const contracts = deferred();
    serveApi(fetchMock, {
      [CONTRACTS]: contracts.promise,
      [ORDERS]: items([]),
    });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("R$ 12.345,67");

    expect(within(alertsCard()).getByText("Avisos")).toBeOnTheScreen();
    expect(within(alertsCard()).queryByText(/^\d+$/)).toBeNull();
    expect(screen.queryByText(/contratos? ·/)).toBeNull();
    expect(screen.queryByText(PLACEHOLDER)).toBeNull();
  });

  // Scenario "Alerts fail without stored alerts".
  it("shows only the title when the alerts fail and none are stored", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: problemResponse(500),
      [ORDERS]: items([]),
    });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("R$ 12.345,67");
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([url]) => String(url).includes(CONTRACTS)),
      ).toBe(true),
    );

    expect(within(alertsCard()).queryByText(/^\d+$/)).toBeNull();
    expect(screen.queryByText(/contratos? ·/)).toBeNull();
    expect(screen.queryByText(PLACEHOLDER)).toBeNull();
  });

  // Scenario "Alerts offline with stored alerts".
  it("shows the stored alerts when there is no connection", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17)]),
      [ORDERS]: items([order(21), order(22)]),
    });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("1 contrato · 2 pedidos");
    await cleanup();

    serveApi(fetchMock, {
      [CONTRACTS]: networkFailure(),
      [ORDERS]: networkFailure(),
    });
    await renderAppSignedIn(fetchMock);

    expect(await screen.findByText("1 contrato · 2 pedidos")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("3")).toBeOnTheScreen();
  });

  // Scenario "Handled notice leaves the home count".
  it("counts one alert less after a notice is marked as handled", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17), contract(18)]),
      [ORDERS]: items([order(21)]),
      [`${CONTRACTS}/17/handled`]: jsonResponse(
        {
          handledBy: { id: MANAGER.id, name: MANAGER.name },
          handledAt: "2026-12-10T15:00:00.000Z",
        },
        { status: 201 },
      ),
    });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("2 contratos · 1 pedido");

    await fireEvent.press(screen.getByLabelText(/^Avisos \(/));
    await fireEvent.press(
      await screen.findByRole("button", {
        name: "Marcar como tratado: contrato CT-17",
      }),
    );
    await waitFor(() =>
      expect(screen.queryByText("Cliente de contrato 17")).toBeNull(),
    );
    await fireEvent.press(screen.getByLabelText(/^Início/));

    expect(await screen.findByText("1 contrato · 1 pedido")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("2")).toBeOnTheScreen();
  });
});

describe("Avisos card refresh (MH-06)", () => {
  const refreshHome = () => screen.getByRole("button", { name: "Atualizar" });
  const contractRequests = () =>
    fetchMock.mock.calls.filter(([url]) => String(url).endsWith(CONTRACTS))
      .length;

  // Scenario "Refresh the home alerts".
  it("fetches the alerts again when Atualizar is used on Início", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17), contract(18)]),
      [ORDERS]: items([order(21)]),
    });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("2 contratos · 1 pedido");

    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17)]),
      [ORDERS]: items([]),
    });
    await fireEvent.press(refreshHome());

    expect(await screen.findByText("1 contrato · 0 pedidos")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("1")).toBeOnTheScreen();
  });

  // Scenario "Refresh the home alerts without a connection".
  it("keeps the alerts it showed when the refresh has no connection", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17), contract(18)]),
      [ORDERS]: items([order(21)]),
    });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("2 contratos · 1 pedido");
    const before = contractRequests();

    serveApi(fetchMock, {
      [WEEKLY_REVENUE_PATH]: networkFailure(),
      [OVERDUE_CUSTOMERS_PATH]: networkFailure(),
      [CHURN_RISKS_PATH]: networkFailure(),
      [CONTRACTS]: networkFailure(),
      [ORDERS]: networkFailure(),
    });
    await fireEvent.press(refreshHome());
    await waitFor(() => expect(contractRequests()).toBeGreaterThan(before));

    expect(await screen.findByText(/sem conexão/)).toBeOnTheScreen();
    expect(screen.getByText("2 contratos · 1 pedido")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("3")).toBeOnTheScreen();
  });
});

describe("Avisos card navigation (MH-03)", () => {
  // Scenarios "Alerts card opens Avisos" and "Alerts card name for screen
  // readers".
  it("is a button named Avisos, without the numbers, that opens Avisos", async () => {
    serveApi(fetchMock, {
      [CONTRACTS]: items([contract(17), contract(18)]),
      [ORDERS]: items([order(21)]),
    });
    const app = await renderAppSignedIn(fetchMock);
    await screen.findByText("2 contratos · 1 pedido");

    const card = alertsCard();
    expect(card.props.accessibilityRole).toBe("button");
    expect(card.props.accessibilityLabel).toBe("Avisos");

    await fireEvent.press(card);

    expect(await screen.findByText("Cliente de pedido 21")).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/alerts");
    expect(screen.getByLabelText("Avisos (3)")).toBeSelected();
  });
});
