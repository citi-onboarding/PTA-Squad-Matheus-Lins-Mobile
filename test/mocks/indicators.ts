/**
 * Fixtures for the portal API reads of the manager home (F16, US-016), as
 * served by backend `main`: `GET /dashboard/weekly-revenue`,
 * `GET /dashboard/overdue-customers`, and `GET /churn-risks`.
 *
 * `serveApi` answers `fetch` by path, so a screen that fires several requests
 * in any order gets the right body for each one.
 */

import { MANAGER, TEST_API_URL, type TestUser, meResponse } from "./auth";
import { type FakeResponse, jsonResponse } from "./http";

export const WEEKLY_REVENUE_PATH = "/dashboard/weekly-revenue";
export const OVERDUE_CUSTOMERS_PATH = "/dashboard/overdue-customers";
export const CHURN_RISKS_PATH = "/churn-risks";

export type WeeklyRevenueBody = {
  weekStart: string;
  weekEnd: string;
  totalCents: number;
  previousTotalCents: number;
  variationCents: number;
  variationPercent: number | null;
  bySeller: { sellerCode: string; sellerName: string; totalCents: number }[];
  byState: { state: string; totalCents: number }[];
  lastSyncAt: string | null;
};

export function weeklyRevenue(
  overrides: Partial<WeeklyRevenueBody> = {},
): WeeklyRevenueBody {
  return {
    weekStart: "2026-12-07",
    weekEnd: "2026-12-13",
    totalCents: 1234567,
    previousTotalCents: 1111111,
    variationCents: 123456,
    variationPercent: 11.1,
    bySeller: [{ sellerCode: "V01", sellerName: "V01", totalCents: 1234567 }],
    byState: [{ state: "PE", totalCents: 1234567 }],
    lastSyncAt: "2026-12-07T12:00:00.000Z",
    ...overrides,
  };
}

/** `count` overdue customers, largest delay first. */
export function overdueCustomers(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    code: `C-${String(100 + index)}`,
    legalName: `Cliente em atraso ${String(index + 1)} Ltda`,
    sellerCode: "V01",
    sellerName: "V01",
    overdueCents: 10000 * (count - index),
    maxDaysLate: 30 - index,
    overdueCount: 1,
  }));
}

export type ChurnBand = "HIGH" | "MEDIUM" | "LOW";

export type ChurnRiskBody = {
  customerCode: string;
  customerName: string;
  segment: string;
  seller: { code: string; name: string | null };
  band: ChurnBand;
  probability: number;
  mainReason: string;
  calculatedAt: string;
  lastPurchaseAt: string | null;
  revenueLast12MonthsCents: number;
  lastContact: null;
};

export function churnRisk(
  overrides: Partial<ChurnRiskBody> = {},
): ChurnRiskBody {
  return {
    customerCode: "C-200",
    customerName: "Construtora Boa Vista",
    segment: "Construtora",
    seller: { code: "V01", name: "Patrícia Lins" },
    band: "HIGH",
    probability: 0.82,
    mainReason: "Sem compras há 90 dias",
    calculatedAt: "2026-12-06T03:00:00.000Z",
    lastPurchaseAt: "2026-09-07T00:00:00.000Z",
    revenueLast12MonthsCents: 4500000,
    lastContact: null,
    ...overrides,
  };
}

/** `high` customers at high risk followed by `medium` at medium risk. */
export function churnRisks(high: number, medium: number) {
  const items = [
    ...Array.from({ length: high }, (_, index) =>
      churnRisk({
        customerCode: `C-H${String(index)}`,
        customerName: `Cliente alto ${String(index + 1)}`,
        band: "HIGH",
        probability: 0.9 - index / 100,
      }),
    ),
    ...Array.from({ length: medium }, (_, index) =>
      churnRisk({
        customerCode: `C-M${String(index)}`,
        customerName: `Cliente médio ${String(index + 1)}`,
        band: "MEDIUM",
        probability: 0.6 - index / 100,
      }),
    ),
  ];
  return { items };
}

/** What a faked path answers: a response, a rejection, or a fresh pick. */
export type Answer = FakeResponse | Error | Promise<FakeResponse>;

/** A response the test releases later, to observe in-progress states. */
export function deferred() {
  let release: (response: FakeResponse) => void = () => undefined;
  const promise = new Promise<FakeResponse>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}

export type ApiAnswers = Partial<Record<string, Answer | (() => Answer)>>;

/** The default answers: 7 overdue, 3 high and 9 medium risk, R$ 12.345,67. */
export function defaultAnswers(user: TestUser = MANAGER): ApiAnswers {
  return {
    "/auth/me": () => meResponse(user),
    "/auth/logout": () => jsonResponse(null, { status: 204 }),
    [WEEKLY_REVENUE_PATH]: () => jsonResponse(weeklyRevenue()),
    [OVERDUE_CUSTOMERS_PATH]: () => jsonResponse(overdueCustomers(7)),
    [CHURN_RISKS_PATH]: () => jsonResponse(churnRisks(3, 9)),
  };
}

/**
 * Answer every `fetch` by its path (query string ignored), starting from
 * `defaultAnswers()` and replacing the paths given. Call it again to change
 * the answers mid-test: `serveApi(fetchMock, { [CHURN_RISKS_PATH]: error })`.
 */
export function serveApi(fetchMock: jest.Mock, answers: ApiAnswers = {}) {
  const current: ApiAnswers = { ...defaultAnswers(), ...answers };
  fetchMock.mockImplementation(async (url: string) => {
    const path = url.replace(TEST_API_URL, "").split("?")[0] ?? "";
    const entry = current[path];
    if (entry === undefined) throw new Error(`No fake answer for ${path}`);
    const answer = typeof entry === "function" ? entry() : entry;
    if (answer instanceof Error) throw answer;
    return answer;
  });
}

/** The number of `fetch` calls made to one API path, query string ignored. */
export function requestsTo(fetchMock: jest.Mock, path: string) {
  return fetchMock.mock.calls.filter(
    ([url]) => (url as string).replace(TEST_API_URL, "").split("?")[0] === path,
  ).length;
}
