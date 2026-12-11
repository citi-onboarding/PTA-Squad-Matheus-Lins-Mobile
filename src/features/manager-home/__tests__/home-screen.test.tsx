import {
  MANAGER,
  meResponse,
  networkFailure,
  pending,
  problemResponse,
} from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  type ApiAnswers,
  CHURN_RISKS_PATH,
  OVERDUE_CUSTOMERS_PATH,
  WEEKLY_REVENUE_PATH,
  deferred,
  overdueCustomers,
  requestsTo,
  serveApi,
  weeklyRevenue,
} from "@test/mocks/indicators";
import { secureStoreItems, secureStoreModule } from "@test/mocks/secure-store";
import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  within,
} from "@test/render";
import { animatedScaleOf, classesOf, holdPress, hostNodes } from "@test/tree";
import { StyleSheet } from "react-native";

import { SessionProvider } from "@/providers";
import { indicatorSnapshot, sessionToken } from "@/services/storage";
import { colors } from "@/styles/tokens";

import { HomeScreen } from "..";

/**
 * manager-home MH-01, MH-02, MH-06, MH-07, and MH-09 on the home view (US-016,
 * RN-13, RN-14, RN-17). The signed-in manager comes from a real session
 * restored through `GET /auth/me`; the portal API is faked at `fetch`.
 */

const fetchMock = mockFetch();

const CARD_TITLES = [
  "Faturamento da semana",
  "Clientes em atraso",
  "Clientes em risco",
  "Avisos",
];

const EMPTY_TEXT = "Os dados aparecerão aqui em breve.";
const OFFLINE_NO_DATA =
  "Sem conexão. Verifique sua internet e tente novamente.";
const FAILED_NO_DATA = "Não foi possível carregar os números agora.";
const OFFLINE_WITH_DATA =
  "Sem conexão. Mostrando os últimos números, buscados em 07/12/2026 14:32.";
const FAILED_WITH_DATA =
  "Não foi possível atualizar agora. Mostrando os últimos números, buscados em 07/12/2026 14:32.";

/** 07/12/2026 at 14:32, local time. */
const FETCH_TIME = new Date(2026, 11, 7, 14, 32);

/** Fake only the clock; timers keep running for the renderer. */
function setNow(date: Date) {
  jest.useFakeTimers({
    now: date,
    doNotFake: [
      "hrtime",
      "nextTick",
      "performance",
      "queueMicrotask",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "requestIdleCallback",
      "cancelIdleCallback",
      "setImmediate",
      "clearImmediate",
      "setInterval",
      "clearInterval",
      "setTimeout",
      "clearTimeout",
    ],
  });
}

beforeEach(() => setNow(FETCH_TIME));
afterEach(() => jest.useRealTimers());

type AlertsSummary = { contracts: number; orders: number } | null;

async function renderHome(
  answers: ApiAnswers = {},
  alerts: AlertsSummary = null,
) {
  await sessionToken.set("token-1");
  serveApi(fetchMock, answers);
  const view = await renderWithProviders(
    <SessionProvider>
      <HomeScreen alerts={alerts} />
    </SessionProvider>,
  );
  await screen.findByText(/^Olá, /);
  return view;
}

/** Render with numbers fetched at FETCH_TIME, then close the view. */
async function fetchNumbersOnce() {
  const view = await renderHome();
  await screen.findByText("R$ 12.345,67");
  await view.unmount();
}

const refreshButton = () => screen.getByRole("button", { name: "Atualizar" });

const HEADER_LINE = "Olá, Fernanda · Atualizado às 14:32";

const PENDING_READS: ApiAnswers = {
  [WEEKLY_REVENUE_PATH]: () => pending(),
  [OVERDUE_CUSTOMERS_PATH]: () => pending(),
  [CHURN_RISKS_PATH]: () => pending(),
};

describe("header (MH-01, MH-06)", () => {
  it("is titled Esta semana, read as the heading", async () => {
    await renderHome();

    expect(
      screen.getByRole("header", { name: "Esta semana" }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole("header", { name: /Olá/ })).toBeNull();
  });

  // Scenario "Greeting before the first numbers".
  it("greets the manager by first name, without a time, before the first numbers", async () => {
    await renderHome(PENDING_READS);

    expect(await screen.findByText("Buscando os números…")).toBeOnTheScreen();
    expect(screen.getByText("Olá, Fernanda")).toBeOnTheScreen();
  });

  it("greets a single-word name as it is", async () => {
    await renderHome({
      "/auth/me": () => meResponse({ ...MANAGER, name: "Fernanda" }),
    });

    expect(await screen.findByText(HEADER_LINE)).toBeOnTheScreen();
  });
});

describe("weekly indicators (MH-02)", () => {
  it("shows the revenue, the comparison, the overdue count, and the risk split", async () => {
    await renderHome();

    expect(await screen.findByText("R$ 12.345,67")).toBeOnTheScreen();
    expect(
      screen.getByText("+R$ 1.234,56 (+11,1%) em relação à semana anterior"),
    ).toBeOnTheScreen();
    expect(screen.getByText("7")).toBeOnTheScreen();
    expect(screen.getByText("12")).toBeOnTheScreen();
    expect(screen.getByText("3 alto · 9 médio")).toBeOnTheScreen();
  });

  it("shows a fall with the minus sign", async () => {
    await renderHome({
      [WEEKLY_REVENUE_PATH]: jsonResponse(
        weeklyRevenue({ variationCents: -50000, variationPercent: -4.2 }),
      ),
    });

    expect(
      await screen.findByText(
        "−R$ 500,00 (−4,2%) em relação à semana anterior",
      ),
    ).toBeOnTheScreen();
  });

  it("explains a missing percent when the previous week had no revenue", async () => {
    await renderHome({
      [WEEKLY_REVENUE_PATH]: jsonResponse(
        weeklyRevenue({ variationCents: 98765, variationPercent: null }),
      ),
    });

    expect(
      await screen.findByText(
        "+R$ 987,65 em relação à semana anterior (sem percentual: a semana anterior não teve faturamento)",
      ),
    ).toBeOnTheScreen();
  });

  // Scenario "Four cards without Por vendedor".
  it("keeps four cards in order, without Por vendedor or a placeholder", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");

    const rendered = screen
      .getAllByText(new RegExp(`^(${CARD_TITLES.join("|")}|Por vendedor)$`))
      .map((node) => node.props.children);
    expect(rendered).toEqual(CARD_TITLES);
    expect(screen.queryByText(EMPTY_TEXT)).toBeNull();
  });

  it("shows no number while the first fetch is in progress", async () => {
    await renderHome(PENDING_READS);

    expect(await screen.findByText("Buscando os números…")).toBeOnTheScreen();
    expect(screen.queryAllByText(/R\$|%/)).toHaveLength(0);
    expect(screen.queryAllByText(/^\d+$/)).toHaveLength(0);
  });

  it("shows a large revenue in full", async () => {
    await renderHome({
      [WEEKLY_REVENUE_PATH]: jsonResponse(
        weeklyRevenue({ totalCents: 123456789012 }),
      ),
    });

    expect(await screen.findByText("R$ 1.234.567.890,12")).toBeOnTheScreen();
  });

  it("uses tabular figures for amounts and counts (MH-09)", async () => {
    await renderHome();

    for (const text of ["R$ 12.345,67", "7", "12"]) {
      const style = StyleSheet.flatten(
        (await screen.findByText(text)).props.style,
      ) as { fontVariant?: string[] } | undefined;
      expect(style?.fontVariant).toContain("tabular-nums");
    }
  });
});

describe("alerts card (MH-02)", () => {
  const alertsCard = () => screen.getByHintText("Abre a lista de avisos");

  // Scenario "Alerts on the home view".
  it("shows the total and the split of contracts and orders", async () => {
    await renderHome({}, { contracts: 2, orders: 1 });

    expect(await screen.findByText("2 contratos · 1 pedido")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("3")).toBeOnTheScreen();
  });

  // Scenario "One contract notice and no order".
  it("uses the singular for one contract", async () => {
    await renderHome({}, { contracts: 1, orders: 0 });

    expect(await screen.findByText("1 contrato · 0 pedidos")).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("1")).toBeOnTheScreen();
  });

  // Scenario "No pending alert".
  it("shows zero when nothing is pending", async () => {
    await renderHome({}, { contracts: 0, orders: 0 });

    expect(
      await screen.findByText("0 contratos · 0 pedidos"),
    ).toBeOnTheScreen();
    expect(within(alertsCard()).getByText("0")).toBeOnTheScreen();
  });

  // Scenarios "Alerts not loaded yet" and "Alerts fail without stored alerts".
  it("shows only the title while no alerts are known", async () => {
    await renderHome({}, null);
    await screen.findByText("R$ 12.345,67");

    expect(within(alertsCard()).getByText("Avisos")).toBeOnTheScreen();
    expect(within(alertsCard()).queryByText(/^\d+$/)).toBeNull();
    expect(screen.queryByText(/contratos? ·/)).toBeNull();
    expect(screen.queryByText(EMPTY_TEXT)).toBeNull();
  });
});

describe("refresh (MH-06)", () => {
  // Scenario "Fetch time".
  it("shows the greeting and the local time of the last fetch in one line", async () => {
    await renderHome();

    expect(await screen.findByText(HEADER_LINE)).toBeOnTheScreen();
  });

  // Scenario "Refresh indicator on Android" (MH-09).
  it("draws the pull-to-refresh indicator in yellow on the dark surface", async () => {
    await renderHome();

    const refreshControl = hostNodes().find(
      (node) => typeof node.props.onRefresh === "function",
    );
    expect(refreshControl?.props.colors).toEqual([colors.primary]);
    expect(refreshControl?.props.progressBackgroundColor).toBe(colors.surface);
  });

  it("fetches the three reads again with Atualizar and shows the new numbers", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");
    serveApi(fetchMock, {
      [WEEKLY_REVENUE_PATH]: jsonResponse(
        weeklyRevenue({ totalCents: 2000000 }),
      ),
      [OVERDUE_CUSTOMERS_PATH]: jsonResponse(overdueCustomers(9)),
    });

    await fireEvent.press(refreshButton());

    expect(await screen.findByText("R$ 20.000,00")).toBeOnTheScreen();
    expect(screen.getByText("9")).toBeOnTheScreen();
    for (const path of [
      WEEKLY_REVENUE_PATH,
      OVERDUE_CUSTOMERS_PATH,
      CHURN_RISKS_PATH,
    ]) {
      expect(requestsTo(fetchMock, path)).toBe(2);
    }
  });

  it("fetches again when the manager pulls to refresh", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");

    const refreshControl = hostNodes().find(
      (node) => typeof node.props.onRefresh === "function",
    );
    expect(refreshControl).toBeDefined();
    await act(async () => {
      await (refreshControl?.props.onRefresh as () => unknown)();
    });

    expect(requestsTo(fetchMock, WEEKLY_REVENUE_PATH)).toBe(2);
  });

  it("says it is fetching from the portal while refreshing", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");
    const answer = deferred();
    serveApi(fetchMock, { [WEEKLY_REVENUE_PATH]: () => answer.promise });

    void fireEvent.press(refreshButton());

    expect(
      await screen.findByText("Buscando no servidor do portal…"),
    ).toBeOnTheScreen();
    await act(async () => {
      answer.release(jsonResponse(weeklyRevenue()));
    });
  });
});

describe("last numbers without a connection (MH-07)", () => {
  it("shows the stored numbers and their fetch time when offline", async () => {
    await fetchNumbersOnce();
    setNow(new Date(2026, 11, 8, 8, 0));

    await renderHome({
      [WEEKLY_REVENUE_PATH]: networkFailure(),
      [OVERDUE_CUSTOMERS_PATH]: networkFailure(),
      [CHURN_RISKS_PATH]: networkFailure(),
    });

    expect(await screen.findByText(OFFLINE_WITH_DATA)).toBeOnTheScreen();
    expect(screen.getByText("R$ 12.345,67")).toBeOnTheScreen();
    expect(screen.getByText("3 alto · 9 médio")).toBeOnTheScreen();
  });

  // Scenario "Fetch time without a connection" (MH-06).
  it("ends the header line with (sem conexão) when offline", async () => {
    await fetchNumbersOnce();
    setNow(new Date(2026, 11, 8, 8, 0));

    await renderHome({ [WEEKLY_REVENUE_PATH]: networkFailure() });

    expect(
      await screen.findByText(`${HEADER_LINE} (sem conexão)`),
    ).toBeOnTheScreen();
  });

  it("exposes the offline banner to screen readers as an alert (MH-09)", async () => {
    await fetchNumbersOnce();

    await renderHome({ [WEEKLY_REVENUE_PATH]: networkFailure() });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(OFFLINE_WITH_DATA);
  });

  it("keeps the numbers with a warning when a refresh gets a server error", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");
    serveApi(fetchMock, { [WEEKLY_REVENUE_PATH]: problemResponse(500) });

    await fireEvent.press(refreshButton());

    expect(await screen.findByText(FAILED_WITH_DATA)).toBeOnTheScreen();
    expect(screen.getByText("R$ 12.345,67")).toBeOnTheScreen();
    expect(screen.getByText(HEADER_LINE)).toBeOnTheScreen();
  });

  it("asks to try again, without numbers, when offline with nothing stored", async () => {
    await renderHome({
      [WEEKLY_REVENUE_PATH]: networkFailure(),
      [OVERDUE_CUSTOMERS_PATH]: networkFailure(),
      [CHURN_RISKS_PATH]: networkFailure(),
    });

    expect(await screen.findByText(OFFLINE_NO_DATA)).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
    expect(screen.queryAllByText(/R\$|%/)).toHaveLength(0);
    expect(screen.queryAllByText(/^\d+$/)).toHaveLength(0);
  });

  it("asks to try again when the first fetch gets a server error", async () => {
    await renderHome({ [OVERDUE_CUSTOMERS_PATH]: problemResponse(500) });

    expect(await screen.findByText(FAILED_NO_DATA)).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
    expect(screen.queryAllByText(/R\$|%/)).toHaveLength(0);
  });

  it("shows the numbers once the connection returns and the manager tries again", async () => {
    await renderHome({
      [WEEKLY_REVENUE_PATH]: networkFailure(),
      [OVERDUE_CUSTOMERS_PATH]: networkFailure(),
      [CHURN_RISKS_PATH]: networkFailure(),
    });
    await screen.findByText(OFFLINE_NO_DATA);
    serveApi(fetchMock);

    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(await screen.findByText("R$ 12.345,67")).toBeOnTheScreen();
    expect(screen.queryByText(OFFLINE_NO_DATA)).not.toBeOnTheScreen();
  });

  it("keeps the stored numbers unchanged when one of the three reads fails", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");
    const stored = await indicatorSnapshot.get();
    setNow(new Date(2026, 11, 7, 15, 0));
    serveApi(fetchMock, {
      [OVERDUE_CUSTOMERS_PATH]: jsonResponse(overdueCustomers(10)),
      [CHURN_RISKS_PATH]: problemResponse(500),
    });

    await fireEvent.press(refreshButton());

    expect(await screen.findByText(FAILED_WITH_DATA)).toBeOnTheScreen();
    expect(screen.getByText("7")).toBeOnTheScreen();
    expect(screen.queryByText("10")).not.toBeOnTheScreen();
    await expect(indicatorSnapshot.get()).resolves.toEqual(stored);
  });

  it("stores only the numbers and the fetch time", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");

    await expect(indicatorSnapshot.get()).resolves.toEqual({
      revenue: {
        totalCents: 1234567,
        variationCents: 123456,
        variationPercent: 11.1,
      },
      overdueCount: 7,
      risk: { high: 3, medium: 9 },
      fetchedAt: FETCH_TIME.toISOString(),
    });
    const everything = [...secureStoreItems.values()].join(" ");
    expect(everything).not.toMatch(/Cliente|Construtora|Patrícia/);
  });

  // Scenario "Stored numbers cannot be read": the device keystore can fail,
  // for example after Android invalidates its key.
  it("fetches the numbers when the stored ones cannot be read", async () => {
    const readNow = secureStoreModule.getItemAsync.getMockImplementation();
    secureStoreModule.getItemAsync.mockImplementation(async (key) => {
      if (key.includes("indicator-snapshot")) throw new Error("Keystore lost");
      return (await readNow?.(key)) ?? null;
    });
    try {
      await renderHome();

      expect(await screen.findByText("R$ 12.345,67")).toBeOnTheScreen();
      expect(screen.queryByText("Buscando os números…")).not.toBeOnTheScreen();
    } finally {
      if (readNow) secureStoreModule.getItemAsync.mockImplementation(readNow);
    }
  });

  // Scenario "Numbers cannot be stored".
  it("shows the fetched numbers without a banner when they cannot be stored", async () => {
    const storeNow = secureStoreModule.setItemAsync.getMockImplementation();
    secureStoreModule.setItemAsync.mockImplementation(async (key, value) => {
      if (key.includes("indicator-snapshot")) throw new Error("Keystore full");
      await storeNow?.(key, value);
    });
    try {
      await renderHome();

      expect(await screen.findByText("R$ 12.345,67")).toBeOnTheScreen();
      expect(screen.getByText(HEADER_LINE)).toBeOnTheScreen();
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.queryByText(/Não foi possível/)).toBeNull();
    } finally {
      if (storeNow) secureStoreModule.setItemAsync.mockImplementation(storeNow);
    }
  });
});

describe("Midnight Radiance 2 surfaces (MH-09)", () => {
  // Scenario "Tappable boundaries".
  it("bounds the at-risk card and Atualizar with the control border", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");

    for (const tappable of [
      screen.getByRole("button", { name: "Clientes em risco" }),
      refreshButton(),
    ]) {
      expect(classesOf(tappable)).toContain("border-control-border");
      expect(classesOf(tappable)).not.toContain("border-hairline");
    }
  });

  it("shrinks the at-risk card to 0.98 while pressed", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");

    await holdPress(screen.getByRole("button", { name: "Clientes em risco" }));

    expect(
      animatedScaleOf(
        screen.getByRole("button", { name: "Clientes em risco" }),
      ),
    ).toBe(0.98);
  });

  // Scenario "Highlighted revenue".
  it("highlights the weekly revenue: glass fill, yellow 30 % border, yellow amount", async () => {
    await renderHome();
    const amount = await screen.findByText("R$ 12.345,67");

    expect(classesOf(amount)).toContain("text-primary");
    const card = hostNodes().find((node) =>
      node.children?.some(
        (child) =>
          typeof child !== "string" &&
          child.children?.join("") === "Faturamento da semana",
      ),
    );
    expect(classesOf(card)).toEqual(
      expect.arrayContaining(["bg-glass-top", "border-primary/30"]),
    );
    expect(classesOf(card)).not.toContain("bg-primary-tint");
  });
});

describe("at-risk card (MH-03)", () => {
  // Scenario "At-risk card name for screen readers".
  it("is a button named Clientes em risco, without its numbers", async () => {
    await renderHome();
    await screen.findByText("R$ 12.345,67");

    expect(
      screen.getByRole("button", { name: "Clientes em risco" }),
    ).toBeOnTheScreen();
  });
});
