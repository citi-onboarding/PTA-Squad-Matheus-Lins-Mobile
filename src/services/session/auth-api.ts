import { httpClient } from "@/services/http";

/**
 * The backend auth contract (backend F01, ADR 0005). Routes sit at the API
 * root; errors arrive as `HttpError` with the Problem Details body.
 */

export type Role = "MANAGER" | "SELLER" | "FINANCE" | "ADMIN";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

type LoginResponse = { token: string; user: AuthUser };

export const authApi = {
  login: (email: string, password: string) =>
    httpClient.post<LoginResponse>("/auth/login", { email, password }),

  me: () => httpClient.get<AuthUser>("/auth/me"),

  /** Ends the session of `token`, which may not be stored yet. */
  logout: (token: string) =>
    httpClient.post<null>("/auth/logout", undefined, {
      headers: { Authorization: `Bearer ${token}` },
    }),
};
