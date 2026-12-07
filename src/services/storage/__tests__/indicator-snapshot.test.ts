import { secureStoreItems } from "@test/mocks/secure-store";

import { type IndicatorSnapshot, indicatorSnapshot } from "..";

/**
 * manager-home MH-07 and design D2: on Android and iOS the last home numbers
 * and their fetch time live in Expo SecureStore, and nothing else does. A
 * value the app cannot read back as its own reads as no snapshot.
 */

const SNAPSHOT: IndicatorSnapshot = {
  revenue: {
    totalCents: 1234567,
    variationCents: 123456,
    variationPercent: 11.1,
  },
  overdueCount: 7,
  risk: { high: 3, medium: 9 },
  fetchedAt: "2026-12-07T17:32:00.000Z",
};

describe("indicatorSnapshot on Android and iOS (MH-07)", () => {
  it("reads nothing before a snapshot is stored", async () => {
    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("stores the numbers and reads them back", async () => {
    await indicatorSnapshot.set(SNAPSHOT);

    await expect(indicatorSnapshot.get()).resolves.toEqual(SNAPSHOT);
  });

  it("keeps a revenue without a percent", async () => {
    const snapshot = {
      ...SNAPSHOT,
      revenue: { ...SNAPSHOT.revenue, variationPercent: null },
    };

    await indicatorSnapshot.set(snapshot);

    await expect(indicatorSnapshot.get()).resolves.toEqual(snapshot);
  });

  it("stores one small value in secure storage", async () => {
    await indicatorSnapshot.set(SNAPSHOT);

    expect(secureStoreItems.size).toBe(1);
    const [stored] = [...secureStoreItems.values()];
    // Expo SecureStore rejects values over 2048 bytes on some devices.
    expect(stored?.length).toBeLessThan(2048);
  });

  it("deletes the snapshot", async () => {
    await indicatorSnapshot.set(SNAPSHOT);

    await indicatorSnapshot.delete();

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
    expect(secureStoreItems.size).toBe(0);
  });

  it("reads a value that is not JSON as no snapshot", async () => {
    await indicatorSnapshot.set(SNAPSHOT);
    const [key] = [...secureStoreItems.keys()];
    secureStoreItems.set(key ?? "", "{not json");

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("reads a value of another version as no snapshot", async () => {
    await indicatorSnapshot.set(SNAPSHOT);
    const [key] = [...secureStoreItems.keys()];
    secureStoreItems.set(
      key ?? "",
      JSON.stringify({ ...SNAPSHOT, version: 99 }),
    );

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });
});
