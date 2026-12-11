import { networkFailure, problemResponse } from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  CHURN_RISKS_PATH,
  OVERDUE_CUSTOMERS_PATH,
  WEEKLY_REVENUE_PATH,
  churnRisk,
  churnRisks,
  overdueCustomers,
  requestsTo,
  serveApi,
  weeklyRevenue,
} from "@test/mocks/indicators";

import { HttpError } from "@/services/http";

import { indicatorsService } from "../services/indicators-service";

/**
 * Design D1: the feature reads only the portal API (RN-14) and turns its
 * answers into the home numbers (MH-02) and the at-risk list (MH-05).
 * `fetch` is the only fake, so the URLs and the client's error mapping run.
 */

const fetchMock = mockFetch();

describe("weekly indicators (MH-02)", () => {
  it("reads the three portal endpoints, without filters", async () => {
    serveApi(fetchMock);

    await indicatorsService.fetchWeeklyIndicators();

    const urls = fetchMock.mock.calls.map(([url]) => url as string).sort();
    expect(urls).toEqual([
      `https://api.test${CHURN_RISKS_PATH}`,
      `https://api.test${OVERDUE_CUSTOMERS_PATH}`,
      `https://api.test${WEEKLY_REVENUE_PATH}`,
    ]);
  });

  it("turns the answers into the revenue, the overdue count, and the risk split", async () => {
    serveApi(fetchMock);

    await expect(indicatorsService.fetchWeeklyIndicators()).resolves.toEqual({
      revenue: {
        totalCents: 1234567,
        variationCents: 123456,
        variationPercent: 11.1,
      },
      overdueCount: 7,
      risk: { high: 3, medium: 9 },
    });
  });

  it("keeps a missing percent as null", async () => {
    serveApi(fetchMock, {
      [WEEKLY_REVENUE_PATH]: jsonResponse(
        weeklyRevenue({ variationCents: 98765, variationPercent: null }),
      ),
    });

    const numbers = await indicatorsService.fetchWeeklyIndicators();

    expect(numbers.revenue.variationPercent).toBeNull();
  });

  it("counts zero when nobody is overdue or at risk", async () => {
    serveApi(fetchMock, {
      [OVERDUE_CUSTOMERS_PATH]: jsonResponse(overdueCustomers(0)),
      [CHURN_RISKS_PATH]: jsonResponse({ items: [] }),
    });

    const numbers = await indicatorsService.fetchWeeklyIndicators();

    expect(numbers.overdueCount).toBe(0);
    expect(numbers.risk).toEqual({ high: 0, medium: 0 });
  });

  it("fails as a whole when one read fails", async () => {
    serveApi(fetchMock, { [CHURN_RISKS_PATH]: problemResponse(500) });

    await expect(indicatorsService.fetchWeeklyIndicators()).rejects.toEqual(
      expect.objectContaining({ status: 500 }),
    );
  });

  it("reports no connection as status 0", async () => {
    serveApi(fetchMock, { [WEEKLY_REVENUE_PATH]: networkFailure() });

    const error: unknown = await indicatorsService
      .fetchWeeklyIndicators()
      .catch((cause: unknown) => cause);

    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(0);
  });
});

describe("at-risk customers (MH-05)", () => {
  it("reads only the churn risks, without filters", async () => {
    serveApi(fetchMock);

    await indicatorsService.fetchAtRiskCustomers();

    expect(requestsTo(fetchMock, CHURN_RISKS_PATH)).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `https://api.test${CHURN_RISKS_PATH}`,
    );
  });

  it("keeps the API order and the fields the list shows", async () => {
    serveApi(fetchMock, {
      [CHURN_RISKS_PATH]: jsonResponse({
        items: [
          churnRisk(),
          churnRisk({
            customerCode: "C-300",
            customerName: "Elétrica Olinda",
            seller: { code: "V02", name: null },
            band: "MEDIUM",
            mainReason: "Queda de 40% no faturamento",
          }),
        ],
      }),
    });

    await expect(indicatorsService.fetchAtRiskCustomers()).resolves.toEqual([
      {
        code: "C-200",
        name: "Construtora Boa Vista",
        seller: "Patrícia Lins",
        band: "HIGH",
        mainReason: "Sem compras há 90 dias",
        calculatedAt: "2026-12-06T03:00:00.000Z",
      },
      {
        code: "C-300",
        name: "Elétrica Olinda",
        seller: "V02",
        band: "MEDIUM",
        mainReason: "Queda de 40% no faturamento",
        calculatedAt: "2026-12-06T03:00:00.000Z",
      },
    ]);
  });

  it("returns an empty list when nobody is at risk", async () => {
    serveApi(fetchMock, { [CHURN_RISKS_PATH]: jsonResponse(churnRisks(0, 0)) });

    await expect(indicatorsService.fetchAtRiskCustomers()).resolves.toEqual([]);
  });
});
