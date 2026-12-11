import { secureStoreItems, secureStoreModule } from "@test/mocks/secure-store";

import { alertCache } from "../alert-cache";

it("round-trips a multi-entry snapshot and deletes every chunk", async () => {
  const snapshot = "Cliente São Luís 🌞".repeat(180);

  await alertCache.set(snapshot);

  expect(await alertCache.get()).toBe(snapshot);
  expect(secureStoreItems.size).toBeGreaterThan(3);
  for (const value of secureStoreItems.values()) {
    expect(
      encodeURIComponent(value).replace(/%[0-9A-F]{2}/g, ".").length,
    ).toBeLessThan(2048);
  }

  await alertCache.delete();
  expect(await alertCache.get()).toBeNull();
  expect(secureStoreItems.size).toBe(0);
});

it("keeps the published snapshot readable when an update fails mid-write", async () => {
  await alertCache.set("Previous snapshot");
  secureStoreModule.setItemAsync
    .mockImplementationOnce(async (key, value) => {
      secureStoreItems.set(key, value);
    })
    .mockRejectedValueOnce(new Error("Storage unavailable"));

  await expect(alertCache.set("New snapshot".repeat(100))).rejects.toThrow(
    "Storage unavailable",
  );
  expect(await alertCache.get()).toBe("Previous snapshot");

  await alertCache.delete();
  expect(secureStoreItems.size).toBe(0);
});
