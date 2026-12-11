import { httpClient } from "@/services/http";

/**
 * The portal API reads of the manager home (US-016, RN-14, design D1),
 * translated into what Início and Risco show (MH-02, MH-05).
 */

export type RiskBand = "HIGH" | "MEDIUM" | "LOW";

export type WeeklyIndicators = {
  revenue: {
    totalCents: number;
    variationCents: number;
    variationPercent: number | null;
  };
  overdueCount: number;
  risk: { high: number; medium: number };
};

export type AtRiskCustomer = {
  code: string;
  name: string;
  /** The seller's name, or their code when the name is unknown. */
  seller: string;
  band: RiskBand;
  mainReason: string;
  /** When the risk was calculated, as an ISO date-time (RN-20). */
  calculatedAt: string;
};

type WeeklyRevenueResponse = {
  totalCents: number;
  variationCents: number;
  variationPercent: number | null;
};

type ChurnRisksResponse = {
  items: {
    customerCode: string;
    customerName: string;
    seller: { code: string; name: string | null };
    band: RiskBand;
    mainReason: string;
    calculatedAt: string;
  }[];
};

const countBand = (items: ChurnRisksResponse["items"], band: RiskBand) =>
  items.filter((item) => item.band === band).length;

export const indicatorsService = {
  /** All three reads or none: one failure rejects the whole fetch (MH-07). */
  async fetchWeeklyIndicators(): Promise<WeeklyIndicators> {
    const [revenue, overdue, risks] = await Promise.all([
      httpClient.get<WeeklyRevenueResponse>("/dashboard/weekly-revenue"),
      httpClient.get<unknown[]>("/dashboard/overdue-customers"),
      httpClient.get<ChurnRisksResponse>("/churn-risks"),
    ]);
    return {
      revenue: {
        totalCents: revenue.totalCents,
        variationCents: revenue.variationCents,
        variationPercent: revenue.variationPercent,
      },
      overdueCount: overdue.length,
      risk: {
        high: countBand(risks.items, "HIGH"),
        medium: countBand(risks.items, "MEDIUM"),
      },
    };
  },

  /** High and medium risk customers, in the API order (MH-05). */
  async fetchAtRiskCustomers(): Promise<AtRiskCustomer[]> {
    const { items } = await httpClient.get<ChurnRisksResponse>("/churn-risks");
    return items.map((item) => ({
      code: item.customerCode,
      name: item.customerName,
      seller: item.seller.name ?? item.seller.code,
      band: item.band,
      mainReason: item.mainReason,
      calculatedAt: item.calculatedAt,
    }));
  },
};
