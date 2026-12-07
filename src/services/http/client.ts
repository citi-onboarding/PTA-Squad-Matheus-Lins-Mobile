import { env } from "@/config/env";

import { HttpError } from "./http-error";

/**
 * The project's HTTP client.
 *
 * This is the only place allowed to call `fetch` (rule R5). Concentrating it
 * here means base URL, timeout, serialization and error mapping are solved
 * once instead of being reimplemented in every feature.
 */

const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * How the session layer plugs into every request (backend ADR 0005): the
 * client reads the stored token to send it as a Bearer credential, and reports
 * a 401 on a request that carried it so the session can end.
 */
export type AuthConfig = {
  getToken: () => Promise<string | null>;
  onUnauthorized: () => void;
};

let auth: AuthConfig | null = null;

export function configureAuth(config: AuthConfig | null) {
  auth = config;
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  signal?: AbortSignal;
};

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    headers = {},
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal,
  } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  // Chains an external signal (e.g. cancel on unmount) into the timeout's own.
  signal?.addEventListener("abort", () => controller.abort(), { once: true });

  const url = path.startsWith("http") ? path : `${env.apiBaseUrl}${path}`;

  // An explicit Authorization header wins; otherwise the stored token is sent.
  const storedToken =
    headers.Authorization === undefined && auth ? await auth.getToken() : null;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (cause) {
    const aborted = cause instanceof Error && cause.name === "AbortError";
    throw new HttpError(
      0,
      aborted
        ? `Request to ${url} exceeded ${timeoutMs}ms.`
        : `Network failure while calling ${url}.`,
      cause,
    );
  } finally {
    clearTimeout(timeout);
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    if (response.status === 401 && storedToken) auth?.onUnauthorized();
    throw new HttpError(
      response.status,
      `${method} ${url} responded ${response.status}.`,
      payload,
    );
  }

  return payload as T;
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const httpClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),

  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "POST", body }),

  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "PUT", body }),

  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "PATCH", body }),

  delete: <T>(
    path: string,
    options?: Omit<RequestOptions, "method" | "body">,
  ) => request<T>(path, { ...options, method: "DELETE" }),
};
