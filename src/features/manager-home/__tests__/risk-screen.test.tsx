import { networkFailure, pending, problemResponse } from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  CHURN_RISKS_PATH,
  type ApiAnswers,
  churnRisk,
  churnRisks,
  deferred,
  requestsTo,
  serveApi,
} from "@test/mocks/indicators";
import { act, fireEvent, renderWithProviders, screen } from "@test/render";
import { type HostNode, hostNodes } from "@test/tree";

import { colors } from "@/styles/tokens";

import { RiskScreen } from "..";

/**
 * manager-home MH-05 and MH-06 on Risco: the customers at high and medium
 * churn risk read from the portal API (US-016, RN-14). Nothing of the list is
 * stored on the device.
 */

const fetchMock = mockFetch();

/** A Tailwind padding utility, for example `px-4` or `p-2`. */
const PADDING = /(^|\s)p[xytrbl]?-\d/;

async function renderRisk(answers: ApiAnswers = {}) {
  serveApi(fetchMock, answers);
  await renderWithProviders(<RiskScreen />);
}

describe("at-risk list (MH-05)", () => {
  // Scenario "Calculation date of each risk" (RN-20).
  it("shows when each risk was calculated, in the item of that customer", async () => {
    await renderRisk({
      [CHURN_RISKS_PATH]: jsonResponse({
        items: [
          churnRisk({ calculatedAt: "2026-12-06T15:00:00.000Z" }),
          churnRisk({
            customerCode: "C-300",
            customerName: "Elétrica Olinda",
            band: "MEDIUM",
            calculatedAt: "2026-11-29T15:00:00.000Z",
          }),
        ],
      }),
    });

    await screen.findByText("Construtora Boa Vista");
    // Each date follows its own customer in reading order.
    const texts = screen
      .getAllByText(/^(Construtora Boa Vista|Elétrica Olinda|Calculado em .+)$/)
      .map((node) => node.props.children as string);
    expect(texts).toEqual([
      "Construtora Boa Vista",
      "Calculado em 06/12/2026",
      "Elétrica Olinda",
      "Calculado em 29/11/2026",
    ]);
  });

  it("shows the title and, for each customer, name, seller, band, and reason", async () => {
    await renderRisk({
      [CHURN_RISKS_PATH]: jsonResponse({
        items: [
          churnRisk(),
          churnRisk({
            customerCode: "C-300",
            customerName: "Elétrica Olinda",
            seller: { code: "V03", name: "Rafael Souza" },
            band: "MEDIUM",
            mainReason: "Queda de 40% no faturamento",
          }),
        ],
      }),
    });

    expect(screen.getByText("Clientes em risco")).toBeOnTheScreen();
    expect(await screen.findByText("Construtora Boa Vista")).toBeOnTheScreen();
    expect(screen.getByText("Vendedor: Patrícia Lins")).toBeOnTheScreen();
    expect(screen.getByText("Risco alto")).toBeOnTheScreen();
    expect(screen.getByText("Sem compras há 90 dias")).toBeOnTheScreen();
    expect(screen.getByText("Elétrica Olinda")).toBeOnTheScreen();
    expect(screen.getByText("Vendedor: Rafael Souza")).toBeOnTheScreen();
    expect(screen.getByText("Risco médio")).toBeOnTheScreen();
    expect(screen.getByText("Queda de 40% no faturamento")).toBeOnTheScreen();
  });

  it("keeps the API order", async () => {
    await renderRisk({ [CHURN_RISKS_PATH]: jsonResponse(churnRisks(2, 2)) });

    await screen.findByText("Cliente alto 1");
    const names = screen
      .getAllByText(/^Cliente (alto|médio) \d$/)
      .map((node) => node.props.children);
    expect(names).toEqual([
      "Cliente alto 1",
      "Cliente alto 2",
      "Cliente médio 1",
      "Cliente médio 2",
    ]);
  });

  // Scenario "Band position with a long name". Jest does not lay out the
  // screen, so the test pins the structure that keeps the band on the first
  // line: a row that never wraps, a name that takes the remaining width and
  // wraps its own text, and a band that keeps its size at the top.
  it("keeps the band at the top right while a long name wraps beside it", async () => {
    const longName = "Serviços Elétricos Gravatá Ltda";
    await renderRisk({
      [CHURN_RISKS_PATH]: jsonResponse({
        items: [churnRisk({ customerName: longName })],
      }),
    });
    await screen.findByText(longName);

    const classesOf = (node: HostNode | undefined) =>
      String(node?.props.className ?? "").split(/\s+/);
    const textIs = (child: HostNode | string, text: string) =>
      typeof child !== "string" &&
      child.type === "Text" &&
      child.children?.join("") === text;
    const row = hostNodes().find(
      (node) =>
        node.children?.some((child) => textIs(child, longName)) &&
        node.children?.some((child) => textIs(child, "Risco alto")),
    );
    const [name, band] = (row?.children ?? []) as HostNode[];

    expect(row).toBeDefined();
    expect(classesOf(row)).toContain("flex-row");
    expect(classesOf(row)).not.toContain("flex-wrap");
    expect(classesOf(name)).toContain("flex-1");
    expect(classesOf(band)).toEqual(
      expect.arrayContaining(["shrink-0", "self-start"]),
    );
  });

  it("shows the seller code when the seller has no name", async () => {
    await renderRisk({
      [CHURN_RISKS_PATH]: jsonResponse({
        items: [churnRisk({ seller: { code: "V02", name: null } })],
      }),
    });

    expect(await screen.findByText("Vendedor: V02")).toBeOnTheScreen();
  });

  it("says nobody is at risk instead of an empty list", async () => {
    await renderRisk({ [CHURN_RISKS_PATH]: jsonResponse(churnRisks(0, 0)) });

    expect(
      await screen.findByText("Nenhum cliente em risco alto ou médio."),
    ).toBeOnTheScreen();
  });

  it("says it is fetching while the list loads", async () => {
    await renderRisk({ [CHURN_RISKS_PATH]: () => pending() });

    expect(
      await screen.findByText("Buscando os clientes em risco…"),
    ).toBeOnTheScreen();
  });

  it("asks to try again, listing nobody, when offline", async () => {
    await renderRisk({ [CHURN_RISKS_PATH]: networkFailure() });

    expect(
      await screen.findByText(
        "Sem conexão. A lista aparece quando a conexão voltar.",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
    expect(screen.queryByText(/^Vendedor:/)).not.toBeOnTheScreen();
  });

  it("asks to try again when the list fails", async () => {
    await renderRisk({ [CHURN_RISKS_PATH]: problemResponse(500) });

    expect(
      await screen.findByText(
        "Não foi possível carregar os clientes em risco.",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Tentar novamente" }),
    ).toBeOnTheScreen();
  });

  it("shows the list after trying again with the connection back", async () => {
    await renderRisk({ [CHURN_RISKS_PATH]: networkFailure() });
    await screen.findByRole("button", { name: "Tentar novamente" });
    serveApi(fetchMock);

    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(await screen.findByText("Cliente alto 1")).toBeOnTheScreen();
  });
});

describe("refresh the list (MH-06)", () => {
  it("fetches the list again with Atualizar and shows the new list", async () => {
    await renderRisk();
    await screen.findByText("Cliente alto 1");
    serveApi(fetchMock, { [CHURN_RISKS_PATH]: jsonResponse(churnRisks(0, 1)) });

    await fireEvent.press(screen.getByRole("button", { name: "Atualizar" }));

    expect(await screen.findByText("Cliente médio 1")).toBeOnTheScreen();
    expect(screen.queryByText("Cliente alto 1")).not.toBeOnTheScreen();
    expect(requestsTo(fetchMock, CHURN_RISKS_PATH)).toBe(2);
  });

  // Scenario "Refresh indicator on Android" (MH-09).
  it("draws the pull-to-refresh indicator in yellow on the dark surface", async () => {
    await renderRisk();
    await screen.findByText("Cliente alto 1");

    const refreshControl = hostNodes().find(
      (node) => typeof node.props.onRefresh === "function",
    );
    expect(refreshControl?.props.colors).toEqual([colors.primary]);
    expect(refreshControl?.props.progressBackgroundColor).toBe(colors.surface);
  });

  it("fetches again when the manager pulls to refresh", async () => {
    await renderRisk();
    await screen.findByText("Cliente alto 1");

    const refreshControl = hostNodes().find(
      (node) => typeof node.props.onRefresh === "function",
    );
    expect(refreshControl).toBeDefined();
    await act(async () => {
      await (refreshControl?.props.onRefresh as () => unknown)();
    });

    expect(requestsTo(fetchMock, CHURN_RISKS_PATH)).toBe(2);
  });

  it("says it is fetching from the portal while refreshing", async () => {
    await renderRisk();
    await screen.findByText("Cliente alto 1");
    const answer = deferred();
    serveApi(fetchMock, { [CHURN_RISKS_PATH]: () => answer.promise });

    void fireEvent.press(screen.getByRole("button", { name: "Atualizar" }));

    expect(
      await screen.findByText("Buscando no servidor do portal…"),
    ).toBeOnTheScreen();
    await act(async () => {
      answer.release(jsonResponse(churnRisks(3, 9)));
    });
  });
});

// On web the safe-area view sets an inline `padding`, which overrides any
// padding class placed on it: the spacing must live on an inner element.
describe("web spacing", () => {
  it("keeps RiskScreen spacing off the safe-area view", async () => {
    serveApi(fetchMock);
    await renderWithProviders(<RiskScreen />);
    await screen.findAllByText(/./);

    const nodes = hostNodes();
    const safeAreas = nodes.filter((node) => node.type === "RNCSafeAreaView");
    expect(safeAreas.length).toBeGreaterThan(0);
    for (const safeArea of safeAreas) {
      expect(String(safeArea.props.className ?? "")).not.toMatch(PADDING);
    }
    expect(
      nodes.some(
        (node) =>
          node.type !== "RNCSafeAreaView" &&
          PADDING.test(String(node.props.className ?? "")),
      ),
    ).toBe(true);
  });
});
