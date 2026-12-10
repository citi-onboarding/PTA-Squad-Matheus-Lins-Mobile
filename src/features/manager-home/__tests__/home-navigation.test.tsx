import {
  MANAGER,
  loginResponse,
  networkFailure,
  problemResponse,
} from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  CHURN_RISKS_PATH,
  OVERDUE_CUSTOMERS_PATH,
  WEEKLY_REVENUE_PATH,
  deferred,
  serveApi,
  weeklyRevenue,
} from "@test/mocks/indicators";
import { secureStoreModule } from "@test/mocks/secure-store";
import {
  ROUTE_TEST_TIMEOUT_MS,
  fireEvent,
  renderAppSignedIn,
  screen,
} from "@test/router";
import { hostNodes } from "@test/tree";
import { DefaultTheme } from "expo-router";
import {
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from "react-native";

import { indicatorSnapshot } from "@/services/storage";
import { colors } from "@/styles/tokens";

/**
 * manager-home MH-03 and MH-08 through the real route tree: the Início,
 * Risco, Avisos, and Sair tabs of a signed-in manager, the at-risk card, and
 * the stored numbers ending with the session.
 */

jest.setTimeout(ROUTE_TEST_TIMEOUT_MS);

const fetchMock = mockFetch();

beforeEach(() => serveApi(fetchMock));

const TABS = ["Início", "Risco", "Avisos", "Sair"];

const tab = (name: string) => screen.getByLabelText(new RegExp(`^${name}`));

describe("tabs (MH-03)", () => {
  it("offers Início, Risco, Avisos, and Sair with Início selected", async () => {
    await renderAppSignedIn(fetchMock);

    for (const name of TABS) {
      expect(tab(name)).toBeOnTheScreen();
    }
    expect(tab("Início")).toBeSelected();
  });

  // On web an SVG renders as a DOM element, and an unknown boolean prop such as
  // `focused` becomes an invalid attribute ("non-boolean attribute" warning).
  it("passes no navigation state to the tab icons", async () => {
    await renderAppSignedIn(fetchMock);

    const svgs = hostNodes().filter((node) => node.type.startsWith("RNSVG"));
    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of svgs) {
      expect(svg.props).not.toHaveProperty("focused");
    }
  });

  it("exposes the platform role: button on iOS, tab on Android and web", async () => {
    await renderAppSignedIn(fetchMock);

    const role = Platform.OS === "ios" ? "button" : "tab";
    for (const name of TABS) {
      expect(
        screen.getByRole(role, { name: new RegExp(`^${name}`) }),
      ).toBeOnTheScreen();
    }
  });

  it("opens Risco with the at-risk list", async () => {
    await renderAppSignedIn(fetchMock);

    await fireEvent.press(tab("Risco"));

    expect(await screen.findByText("Cliente alto 1")).toBeOnTheScreen();
    expect(tab("Risco")).toBeSelected();
  });

  it("opens Risco from the at-risk card on Início", async () => {
    const app = await renderAppSignedIn(fetchMock);
    const card = await screen.findByRole("button", {
      name: /^Clientes em risco/,
    });

    await fireEvent.press(card);

    expect(await screen.findByText("Cliente alto 1")).toBeOnTheScreen();
    expect(tab("Risco")).toBeSelected();
    expect(app.getPathname()).toBe("/risk");
  });

  // MH-09, scenario "Dark behind the tab bar": the tab bar is translucent, so
  // whatever navigation paints under it shows through.
  it("paints navigation in the dark canvas, never the light default", async () => {
    await renderAppSignedIn(fetchMock);

    const backgrounds = hostNodes()
      .map(
        (node) =>
          (StyleSheet.flatten(node.props.style as StyleProp<ViewStyle>) ?? {})
            .backgroundColor,
      )
      .filter((color) => color !== undefined)
      .map((color) => String(color));
    expect(backgrounds).toContain(colors.canvas);
    expect(backgrounds).not.toContain(DefaultTheme.colors.background);
    expect(backgrounds).not.toContain(DefaultTheme.colors.card);
  });

  it("opens Avisos with its empty text", async () => {
    await renderAppSignedIn(fetchMock);

    await fireEvent.press(tab("Avisos"));

    expect(
      await screen.findByText("Os avisos aparecerão aqui em breve."),
    ).toBeOnTheScreen();
    expect(tab("Avisos")).toBeSelected();
  });
});

describe("stored numbers end with the session (MH-08)", () => {
  const OFFLINE_NO_DATA =
    "Sem conexão. Verifique sua internet e tente novamente.";

  it("deletes the numbers when the manager selects Sair", async () => {
    await renderAppSignedIn(fetchMock);
    await screen.findByText("R$ 12.345,67");
    await expect(indicatorSnapshot.get()).resolves.not.toBeNull();

    await fireEvent.press(tab("Sair"));

    expect(
      await screen.findByRole("button", { name: "Entrar" }),
    ).toBeOnTheScreen();
    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  // Scenario "Sair during a fetch". The portal answers right after the device
  // deleted the stored data and before the home view closes, so only the
  // session ending can stop the numbers from being stored again.
  it("stores nothing from a fetch the portal answers after Sair", async () => {
    const answer = deferred();
    serveApi(fetchMock, { [WEEKLY_REVENUE_PATH]: () => answer.promise });
    await renderAppSignedIn(fetchMock);
    await screen.findByText("Buscando os números…");

    const deleteNow = secureStoreModule.deleteItemAsync.getMockImplementation();
    secureStoreModule.deleteItemAsync.mockImplementation(async (key) => {
      await deleteNow?.(key);
      answer.release(jsonResponse(weeklyRevenue()));
      // Long enough for the three reads to settle before the view closes.
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    try {
      await fireEvent.press(tab("Sair"));

      expect(
        await screen.findByRole("button", { name: "Entrar" }),
      ).toBeOnTheScreen();
      await expect(indicatorSnapshot.get()).resolves.toBeNull();
    } finally {
      if (deleteNow) {
        secureStoreModule.deleteItemAsync.mockImplementation(deleteNow);
      }
    }
  });

  it("deletes the numbers and opens sign-in when a read gets 401", async () => {
    await renderAppSignedIn(fetchMock);
    await screen.findByText("R$ 12.345,67");
    serveApi(fetchMock, { [WEEKLY_REVENUE_PATH]: problemResponse(401) });

    await fireEvent.press(screen.getByRole("button", { name: "Atualizar" }));

    expect(
      await screen.findByRole("button", { name: "Entrar" }),
    ).toBeOnTheScreen();
    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("shows no previous numbers on the next sign-in without a connection", async () => {
    await renderAppSignedIn(fetchMock);
    await screen.findByText("R$ 12.345,67");
    await fireEvent.press(tab("Sair"));
    await screen.findByRole("button", { name: "Entrar" });
    serveApi(fetchMock, {
      "/auth/login": () => loginResponse(MANAGER),
      [WEEKLY_REVENUE_PATH]: networkFailure(),
      [OVERDUE_CUSTOMERS_PATH]: networkFailure(),
      [CHURN_RISKS_PATH]: networkFailure(),
    });

    await fireEvent.changeText(screen.getByLabelText("E-mail"), MANAGER.email);
    await fireEvent.changeText(screen.getByLabelText("Senha"), "secret");
    await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText(OFFLINE_NO_DATA)).toBeOnTheScreen();
    expect(screen.queryAllByText(/R\$|%/)).toHaveLength(0);
  });
});
