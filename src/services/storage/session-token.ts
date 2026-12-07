import * as SecureStore from "expo-secure-store";

import { SESSION_TOKEN_KEY } from "./keys";

/**
 * The session token on Android and iOS: platform secure storage only
 * (keychain/keystore), never plain storage (backend ADR 0005).
 * Web resolves `session-token.web.ts` instead.
 */
export const sessionToken = {
  get: () => SecureStore.getItemAsync(SESSION_TOKEN_KEY),
  set: (token: string) => SecureStore.setItemAsync(SESSION_TOKEN_KEY, token),
  delete: () => SecureStore.deleteItemAsync(SESSION_TOKEN_KEY),
};
