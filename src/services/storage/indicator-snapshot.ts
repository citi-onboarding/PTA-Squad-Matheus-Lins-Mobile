import * as SecureStore from "expo-secure-store";

import {
  INDICATOR_SNAPSHOT_KEY,
  type IndicatorSnapshot,
  decodeSnapshot,
  encodeSnapshot,
} from "./indicator-snapshot-codec";

/**
 * The last home numbers on Android and iOS, in SecureStore: a few hundred
 * bytes, under its 2048-byte limit. Web resolves `indicator-snapshot.web.ts`.
 */
export const indicatorSnapshot = {
  get: async () =>
    decodeSnapshot(await SecureStore.getItemAsync(INDICATOR_SNAPSHOT_KEY)),
  set: (snapshot: IndicatorSnapshot) =>
    SecureStore.setItemAsync(INDICATOR_SNAPSHOT_KEY, encodeSnapshot(snapshot)),
  delete: () => SecureStore.deleteItemAsync(INDICATOR_SNAPSHOT_KEY),
};
