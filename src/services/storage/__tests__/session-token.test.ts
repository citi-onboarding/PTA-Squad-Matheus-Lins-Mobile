import { secureStoreItems, secureStoreModule } from "@test/mocks/secure-store";

import { sessionToken } from "@/services/storage";

/**
 * MA-09 — on Android and iOS the session token lives only in the platform's
 * secure storage (backend ADR 0005). Jest runs the native build of the module.
 */

describe("sessionToken on native (MA-09)", () => {
  it("writes the token to secure storage", async () => {
    await sessionToken.set("abc");

    expect([...secureStoreItems.values()]).toEqual(["abc"]);
    expect(secureStoreModule.setItemAsync).toHaveBeenCalledTimes(1);
  });

  it("reads the stored token back", async () => {
    await sessionToken.set("abc");

    await expect(sessionToken.get()).resolves.toBe("abc");
  });

  it("returns null when no token is stored", async () => {
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("deletes the token", async () => {
    await sessionToken.set("abc");
    await sessionToken.delete();

    expect(secureStoreItems.size).toBe(0);
    await expect(sessionToken.get()).resolves.toBeNull();
  });
});
