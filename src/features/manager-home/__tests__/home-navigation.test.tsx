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
  getTab,
  renderAppSignedIn,
  screen,
} from "@test/router";
import { type HostNode, hostNodes } from "@test/tree";
import { DefaultTheme } from "expo-router";
import {
  PixelRatio,
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from "react-native";

import { indicatorSnapshot } from "@/services/storage";
import { colors, radius } from "@/styles/tokens";

/**
 * manager-home MH-03 and MH-08 through the real route tree: the Início,
 * Risco, Avisos, and Sair tabs of a signed-in manager, the at-risk card, and
 * the stored numbers ending with the session.
 */

jest.setTimeout(ROUTE_TEST_TIMEOUT_MS);

const fetchMock = mockFetch();

beforeEach(() => serveApi(fetchMock));

const TABS = ["Início", "Risco", "Avisos", "Sair"];

const tab = (name: string) => getTab(name);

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
      const withRole = screen
        .getAllByRole(role, { name: new RegExp(`^${name}`) })
        .filter(
          (node) => node.props.accessibilityState?.selected !== undefined,
        );
      expect(withRole).toEqual([tab(name)]);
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

  it("opens Avisos and shows the empty state when both feeds are empty", async () => {
    serveApi(fetchMock, {
      "/contract-notices": jsonResponse({ items: [] }),
      "/alerts/awaiting-finance": jsonResponse({ items: [] }),
    });
    await renderAppSignedIn(fetchMock);

    await fireEvent.press(tab("Avisos"));

    expect(await screen.findByText("Nenhum aviso agora")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Contratos" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Pedidos" })).toBeOnTheScreen();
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

// MH-10 (manager request of 2026-12-10): the tab bar floats as a pill.
describe("floating tab bar (MH-10)", () => {
  const PILL = Number.parseInt(radius.pill, 10);

  const styleOf = (node: { props: Record<string, unknown> }) =>
    StyleSheet.flatten(node.props.style as StyleProp<ViewStyle>) ?? {};

  /** The bar: the parent of the library "tablist", and its four tab slots. */
  const barNode = () => {
    const visit = (
      node: HostNode | string,
      parent: HostNode | null,
    ): { bar: HostNode; slots: HostNode[] } | null => {
      if (typeof node === "string") return null;
      if (node.props.role === "tablist" && parent)
        return {
          bar: parent,
          slots: (node.children ?? []).filter(
            (child): child is HostNode => typeof child !== "string",
          ),
        };
      for (const child of node.children ?? []) {
        const found = visit(child, node);
        if (found) return found;
      }
      return null;
    };
    const found = visit(screen.toJSON() as HostNode, null);
    if (!found) throw new Error("No tab list");
    return found;
  };
  const bar = () => styleOf(barNode().bar);

  it("floats as a rounded pill away from the screen sides and bottom", async () => {
    await renderAppSignedIn(fetchMock);

    const style = bar();
    expect(style.position).toBe("absolute");
    expect(style.borderRadius).toBe(PILL);
    expect(Number(style.left)).toBeGreaterThan(0);
    expect(Number(style.right)).toBeGreaterThan(0);
    // The safe area is added in floating-tab-bar.test.tsx; route tests run with 0.
    expect(Number(style.bottom)).toBeGreaterThan(0);
    expect(style.backgroundColor).toBe(colors["glass-strong"]);
    // On web the library's logical `start: 0` / `end: 0` win over left/right.
    expect(style.start).toBe(style.left);
    expect(style.end).toBe(style.right);
    expect(style.borderColor).toBe(colors.hairline);
    for (const slot of barNode().slots)
      expect(Number(styleOf(slot).minHeight)).toBeGreaterThanOrEqual(48);
  });

  it("grows with the font scale and keeps the screens clear of it", async () => {
    const fontScale = jest.spyOn(PixelRatio, "getFontScale").mockReturnValue(2);
    try {
      await renderAppSignedIn(fetchMock);

      const { height, bottom } = bar();
      expect(Number(height)).toBeGreaterThan(64);
      const scroll = hostNodes().find((node) => node.type === "RCTScrollView");
      const content = StyleSheet.flatten(
        scroll?.props.contentContainerStyle as StyleProp<ViewStyle>,
      );
      expect(Number(content?.paddingBottom)).toBeGreaterThanOrEqual(
        Number(height) + Number(bottom),
      );
    } finally {
      fontScale.mockRestore();
    }
  });

  it("puts a primary-tint pill behind the selected tab only", async () => {
    await renderAppSignedIn(fetchMock);

    const pill = (name: string) => styleOf(tab(name));
    expect(pill("Início")).toMatchObject({
      backgroundColor: colors["primary-tint"],
      borderRadius: PILL,
    });
    for (const name of ["Risco", "Avisos", "Sair"])
      expect(pill(name).backgroundColor).not.toBe(colors["primary-tint"]);

    await fireEvent.press(tab("Risco"));

    expect(pill("Risco").backgroundColor).toBe(colors["primary-tint"]);
    expect(pill("Início").backgroundColor).not.toBe(colors["primary-tint"]);
  });

  it("ends every scrolling screen with room for the floating bar", async () => {
    await renderAppSignedIn(fetchMock);
    await fireEvent.press(tab("Risco"));
    await screen.findByText(/Clientes em risco/);

    const { height, bottom } = bar();
    const clearance = Number(height) + Number(bottom);
    const scrollViews = hostNodes().filter(
      (node) => node.type === "RCTScrollView",
    );
    expect(scrollViews.length).toBeGreaterThanOrEqual(2);
    for (const scroll of scrollViews) {
      const content = StyleSheet.flatten(
        scroll.props.contentContainerStyle as StyleProp<ViewStyle>,
      );
      expect(Number(content?.paddingBottom)).toBeGreaterThanOrEqual(clearance);
    }
  });
});
