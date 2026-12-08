import {
  INDICATOR_SNAPSHOT_KEY,
  type IndicatorSnapshot,
  decodeSnapshot,
  encodeSnapshot,
} from "./indicator-snapshot-codec";

/**
 * The last home numbers on web: per-tab `sessionStorage`, like the session
 * token, never `localStorage`. Static rendering has no browser storage, so
 * its absence, like a read the browser refuses, reads as no snapshot (MH-07).
 */

const storage = (): Storage | undefined => globalThis.sessionStorage;

const read = () => {
  try {
    return storage()?.getItem(INDICATOR_SNAPSHOT_KEY) ?? null;
  } catch {
    return null;
  }
};

export const indicatorSnapshot = {
  get: async () => decodeSnapshot(read()),
  set: async (snapshot: IndicatorSnapshot) => {
    storage()?.setItem(INDICATOR_SNAPSHOT_KEY, encodeSnapshot(snapshot));
  },
  delete: async () => {
    storage()?.removeItem(INDICATOR_SNAPSHOT_KEY);
  },
};
