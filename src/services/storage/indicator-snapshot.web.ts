import {
  INDICATOR_SNAPSHOT_KEY,
  type IndicatorSnapshot,
  decodeSnapshot,
  encodeSnapshot,
} from "./indicator-snapshot-codec";

/**
 * The last home numbers on web: per-tab `sessionStorage`, like the session
 * token, never `localStorage`. Static rendering has no browser storage, so
 * its absence reads as no snapshot.
 */

const storage = (): Storage | undefined => globalThis.sessionStorage;

export const indicatorSnapshot = {
  get: async () =>
    decodeSnapshot(storage()?.getItem(INDICATOR_SNAPSHOT_KEY) ?? null),
  set: async (snapshot: IndicatorSnapshot) => {
    storage()?.setItem(INDICATOR_SNAPSHOT_KEY, encodeSnapshot(snapshot));
  },
  delete: async () => {
    storage()?.removeItem(INDICATOR_SNAPSHOT_KEY);
  },
};
