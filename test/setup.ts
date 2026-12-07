/**
 * Global test setup, loaded before every suite.
 *
 * The mocks below cover native modules that do not exist in the Jest
 * environment. Without them, any test that mounts the provider tree would fail
 * for reasons unrelated to what it is testing.
 */

import { secureStoreItems } from "./mocks/secure-store";

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: jest.fn().mockResolvedValue(undefined),
  hideAsync: jest.fn().mockResolvedValue(undefined),
  setOptions: jest.fn(),
}));

jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("expo-font", () => ({
  ...jest.requireActual("expo-font"),
  useFonts: () => [true, null],
}));

// Native keychain/keystore, which does not exist under Jest.
jest.mock(
  "expo-secure-store",
  () => jest.requireActual("./mocks/secure-store").secureStoreModule,
);

// Suites never depend on a local `.env`: every request goes to this base URL.
process.env.EXPO_PUBLIC_API_URL = "https://api.test";

// Every test starts with clean mocks and an empty secure store.
afterEach(() => {
  jest.clearAllMocks();
  secureStoreItems.clear();
});
