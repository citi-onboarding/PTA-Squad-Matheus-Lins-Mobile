import { mockFetch } from "@test/mocks/http";
import {
  ROUTE_TEST_TIMEOUT_MS,
  fireEvent,
  renderAppSignedIn,
  screen,
} from "@test/router";
import { hostNodes } from "@test/tree";
import { Platform } from "react-native";

/**
 * manager-home MH-03 through the real route tree: the Início, Risco, Avisos,
 * and Sair tabs of a signed-in manager.
 */

jest.setTimeout(ROUTE_TEST_TIMEOUT_MS);

const fetchMock = mockFetch();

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

  it("opens Risco with its empty text", async () => {
    await renderAppSignedIn(fetchMock);

    await fireEvent.press(tab("Risco"));

    expect(
      await screen.findByText("Os clientes em risco aparecerão aqui em breve."),
    ).toBeOnTheScreen();
    expect(tab("Risco")).toBeSelected();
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
