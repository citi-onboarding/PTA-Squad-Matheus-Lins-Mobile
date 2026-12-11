import { httpClient } from "@/services/http";
import { alertCache, sessionToken } from "@/services/storage";

export type ContractNotice = {
  contractId: number;
  number: string;
  customerCode: string;
  customerName: string;
  endDate: string;
  noticeDeadline: string;
  status: "NOTICE_DUE" | "NOTICE_OVERDUE";
};

export type FinanceAlert = {
  orderId: number;
  customerName: string;
  sellerName: string;
  totalCents: number;
  forwardedAt: string;
  businessDaysWaiting: number;
};

export type AlertSnapshot = {
  contracts: ContractNotice[];
  orders: FinanceAlert[];
  fetchedAt: string;
};

type StoredAlerts = AlertSnapshot & {
  version: 1;
  owner: number;
  token: string;
};

export async function readAlerts(owner?: number) {
  const [token, raw] = await Promise.all([
    sessionToken.get(),
    alertCache.get(),
  ]);
  if (!token || !raw) return null;
  try {
    const snapshot = JSON.parse(raw) as Partial<StoredAlerts>;
    if (
      snapshot.version !== 1 ||
      snapshot.token !== token ||
      typeof snapshot.owner !== "number" ||
      (owner !== undefined && snapshot.owner !== owner) ||
      !Array.isArray(snapshot.contracts) ||
      !Array.isArray(snapshot.orders) ||
      typeof snapshot.fetchedAt !== "string" ||
      !Number.isFinite(Date.parse(snapshot.fetchedAt))
    ) {
      return null;
    }
    const { contracts, orders, fetchedAt } = snapshot;
    return { contracts, orders, fetchedAt };
  } catch {
    return null;
  }
}

export const saveAlerts = (
  snapshot: AlertSnapshot,
  owner: number,
  token: string,
) => alertCache.set(JSON.stringify({ ...snapshot, version: 1, owner, token }));

export async function fetchAlerts(): Promise<AlertSnapshot> {
  const [contracts, orders] = await Promise.all([
    httpClient.get<{ items: ContractNotice[] }>("/contract-notices"),
    httpClient.get<{ items: FinanceAlert[] }>("/alerts/awaiting-finance"),
  ]);
  if (!Array.isArray(contracts?.items) || !Array.isArray(orders?.items)) {
    throw new Error("Invalid alerts response.");
  }
  return {
    contracts: contracts.items,
    orders: orders.items,
    fetchedAt: new Date().toISOString(),
  };
}

export const handleContract = (contractId: number) =>
  httpClient.post<{
    handledBy: { id: number; name: string };
    handledAt: string;
  }>(`/contract-notices/${contractId}/handled`);
