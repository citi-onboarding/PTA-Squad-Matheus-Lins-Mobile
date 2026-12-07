/**
 * In-memory fake of `expo-secure-store`, the native keychain/keystore module.
 *
 * Jest has no native layer, so `test/setup.ts` replaces the module with this
 * fake for every suite. Tests read `secureStoreItems` to check what the app
 * wrote to secure storage; the map is cleared after each test.
 */

export const secureStoreItems = new Map<string, string>();

export const secureStoreModule = {
  getItemAsync: jest.fn(
    async (key: string) => secureStoreItems.get(key) ?? null,
  ),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    secureStoreItems.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    secureStoreItems.delete(key);
  }),
};
