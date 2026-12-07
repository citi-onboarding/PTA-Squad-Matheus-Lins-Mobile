/**
 * The last home numbers and the time they were fetched (manager-home MH-07,
 * design D2). Only numbers: no customer name or list ever reaches the device.
 */
export type IndicatorSnapshot = {
  revenue: {
    totalCents: number;
    variationCents: number;
    variationPercent: number | null;
  };
  overdueCount: number;
  risk: { high: number; medium: number };
  /** ISO time of the fetch. */
  fetchedAt: string;
};

/** Storage key of the snapshot, shared by the native and web stores. */
export const INDICATOR_SNAPSHOT_KEY = "distrilux.indicator-snapshot";

const VERSION = 1;

export function encodeSnapshot(snapshot: IndicatorSnapshot) {
  const { revenue, overdueCount, risk, fetchedAt } = snapshot;
  return JSON.stringify({
    version: VERSION,
    revenue,
    overdueCount,
    risk,
    fetchedAt,
  });
}

/** A value the app cannot read back as its own reads as no snapshot. */
export function decodeSnapshot(value: string | null): IndicatorSnapshot | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<
      IndicatorSnapshot & { version: number }
    >;
    if (parsed.version !== VERSION) return null;
    const { revenue, overdueCount, risk, fetchedAt } = parsed;
    if (!revenue || overdueCount === undefined || !risk || !fetchedAt)
      return null;
    return { revenue, overdueCount, risk, fetchedAt };
  } catch {
    return null;
  }
}
