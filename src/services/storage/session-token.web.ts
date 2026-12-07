/**
 * The session token on web: per-tab `sessionStorage`, as in the portal, never
 * `localStorage` (backend ADR 0005). Static rendering has no browser storage,
 * so its absence reads as "no token".
 */

import { SESSION_TOKEN_KEY } from "./keys";

const storage = (): Storage | undefined => globalThis.sessionStorage;

export const sessionToken = {
  get: async () => storage()?.getItem(SESSION_TOKEN_KEY) ?? null,
  set: async (token: string) => {
    storage()?.setItem(SESSION_TOKEN_KEY, token);
  },
  delete: async () => {
    storage()?.removeItem(SESSION_TOKEN_KEY);
  },
};
