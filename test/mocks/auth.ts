/**
 * Fixtures for the backend auth contract (backend F01, ADR 0005).
 *
 * `POST /auth/login` returns `{ token, user }`; `GET /auth/me` returns the user;
 * errors are Problem Details with a `detail` string.
 */

import { jsonResponse } from "./http";

export const TEST_API_URL = "https://api.test";

export type TestUser = {
  id: number;
  name: string;
  email: string;
  role: "MANAGER" | "SELLER" | "FINANCE" | "ADMIN";
};

export const MANAGER: TestUser = {
  id: 1,
  name: "Fernanda Cavalcanti",
  email: "fernanda.cavalcanti@distrilux.test",
  role: "MANAGER",
};

export const SELLER: TestUser = {
  id: 7,
  name: "Patrícia Lins",
  email: "patricia.lins@distrilux.test",
  role: "SELLER",
};

export const FINANCE: TestUser = {
  id: 2,
  name: "Sérgio Barros",
  email: "sergio.barros@distrilux.test",
  role: "FINANCE",
};

export const ADMIN: TestUser = {
  id: 3,
  name: "Lucas Moura",
  email: "lucas.moura@distrilux.test",
  role: "ADMIN",
};

export const loginResponse = (user: TestUser, token = `token-${user.id}`) =>
  jsonResponse({ token, user });

export const meResponse = (user: TestUser) => jsonResponse(user);

export const problemResponse = (status: number, detail?: string) =>
  jsonResponse(
    {
      type: "about:blank",
      title: "Error",
      status,
      ...(detail === undefined ? {} : { detail }),
      instance: "/auth/login",
    },
    { status },
  );

export const networkFailure = () => new TypeError("Network request failed");

/** A response that never arrives, to observe in-progress states. */
export const pending = () => new Promise<never>(() => {});

/** The `fetch` calls made to one API path, for example `/auth/logout`. */
export function callsTo(fetchMock: jest.Mock, path: string) {
  return fetchMock.mock.calls.filter(
    ([url]) => url === `${TEST_API_URL}${path}`,
  ) as [string, RequestInit][];
}
