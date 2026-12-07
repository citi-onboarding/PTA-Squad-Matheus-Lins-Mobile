/**
 * Global test setup, loaded before every suite.
 *
 * The mocks below cover native modules that do not exist in the Jest
 * environment. Without them, any test that mounts the provider tree would fail
 * for reasons unrelated to what it is testing.
 */

import { setReducedMotion } from "./mocks/reduced-motion";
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

// The device's reduced-motion setting (Midnight Radiance 2, MH-09, MA-11).
// `__esModule` keeps `import Animated from "react-native-reanimated"` working:
// a spread drops the non-enumerable flag.
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  ...jest.requireActual("react-native-reanimated"),
  useReducedMotion: () =>
    jest.requireActual("./mocks/reduced-motion").isReducedMotion(),
}));

// The React Native preset renders the native pull-to-refresh without its
// props; this one keeps them, so a test can pull to refresh (MH-06).
jest.mock(
  "react-native/Libraries/Components/RefreshControl/RefreshControl",
  () => {
    const { createElement } =
      jest.requireActual<typeof import("react")>("react");
    const requireNativeComponent = jest.requireActual<{
      default: (name: string) => React.ComponentType<object>;
    }>("react-native/Libraries/ReactNative/requireNativeComponent").default;
    const RCTRefreshControl = requireNativeComponent("RCTRefreshControl");
    return {
      __esModule: true,
      default: (props: object) => createElement(RCTRefreshControl, props),
    };
  },
);

// Suites never depend on a local `.env`: every request goes to this base URL.
process.env.EXPO_PUBLIC_API_URL = "https://api.test";

// Every test starts with clean mocks and an empty secure store.
afterEach(() => {
  jest.clearAllMocks();
  secureStoreItems.clear();
  setReducedMotion(false);
});
