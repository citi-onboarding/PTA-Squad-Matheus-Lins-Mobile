import { MANAGER, meResponse } from "@test/mocks/auth";
import { mockFetch } from "@test/mocks/http";
import { renderWithProviders, screen } from "@test/render";

import { SessionProvider } from "@/providers";
import { sessionToken } from "@/services/storage";

import { AlertsScreen, HomeScreen, RiskScreen } from "..";

/**
 * manager-home MH-01 to MH-03: the home structure and the empty tabs before
 * indicator data exists (US-016). The signed-in manager comes from a real
 * session restored through `GET /auth/me`.
 */

const fetchMock = mockFetch();

const CARD_TITLES = [
  "Faturamento da semana",
  "Clientes em atraso",
  "Clientes em risco",
  "Por vendedor",
  "Avisos",
];

const EMPTY_TEXT = "Os dados aparecerão aqui em breve.";

async function renderHomeAs(name: string) {
  await sessionToken.set("token-1");
  fetchMock.mockResolvedValueOnce(meResponse({ ...MANAGER, name }));
  await renderWithProviders(
    <SessionProvider>
      <HomeScreen />
    </SessionProvider>,
  );
  await screen.findByText(/^Olá, /);
}

describe("HomeScreen", () => {
  describe("greeting (MH-01)", () => {
    it("greets the manager by first name and shows the week heading", async () => {
      await renderHomeAs("Fernanda Cavalcanti");

      expect(screen.getByText("Olá, Fernanda")).toBeOnTheScreen();
      expect(screen.getByText("Esta semana")).toBeOnTheScreen();
    });

    it("greets a single-word name as it is", async () => {
      await renderHomeAs("Fernanda");

      expect(screen.getByText("Olá, Fernanda")).toBeOnTheScreen();
    });
  });

  describe("empty indicator cards (MH-02)", () => {
    it("shows the five card titles in order, each with the empty text", async () => {
      await renderHomeAs("Fernanda Cavalcanti");

      const titles = CARD_TITLES.map((title) => screen.getByText(title));
      const rendered = screen
        .getAllByText(new RegExp(`^(${CARD_TITLES.join("|")})$`))
        .map((node) => node.props.children);
      expect(rendered).toEqual(CARD_TITLES);
      expect(titles).toHaveLength(5);
      expect(screen.getAllByText(EMPTY_TEXT)).toHaveLength(5);
    });

    it("shows no amount, count, or percentage", async () => {
      await renderHomeAs("Fernanda Cavalcanti");

      expect(screen.queryAllByText(/R\$|\d|%/)).toHaveLength(0);
    });
  });
});

describe("empty tabs (MH-03)", () => {
  it("RiskScreen tells the manager that at-risk customers come soon", async () => {
    await renderWithProviders(<RiskScreen />);

    expect(screen.getByText("Clientes em risco")).toBeOnTheScreen();
    expect(
      screen.getByText("Os clientes em risco aparecerão aqui em breve."),
    ).toBeOnTheScreen();
  });

  it("AlertsScreen tells the manager that alerts come soon", async () => {
    await renderWithProviders(<AlertsScreen />);

    expect(screen.getByText("Avisos")).toBeOnTheScreen();
    expect(
      screen.getByText("Os avisos aparecerão aqui em breve."),
    ).toBeOnTheScreen();
  });
});
