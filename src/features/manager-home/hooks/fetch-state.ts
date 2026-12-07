import { HttpError } from "@/services/http";

/**
 * Where a read stands: the first fetch, a refresh over data already shown,
 * or nothing in progress (MH-06).
 */
export type FetchPhase = "loading" | "refreshing" | "idle";

/** Why a read failed, as the screens tell it (MH-05, MH-07). */
export type FetchProblem = "offline" | "failed";

/**
 * Status 0 never reached the server; any other failure is the portal's. A 401
 * needs nothing here: the HTTP client already ended the session.
 */
export const problemOf = (error: unknown): FetchProblem =>
  error instanceof HttpError && error.status === 0 ? "offline" : "failed";
