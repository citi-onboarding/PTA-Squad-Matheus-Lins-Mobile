import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { HttpError, configureAuth } from "@/services/http";
import { type AuthUser, authApi } from "@/services/session";
import {
  alertCache,
  indicatorSnapshot,
  sessionToken,
} from "@/services/storage";

/**
 * The manager's session as the whole app sees it (manager-auth MA-01,
 * MA-04 to MA-08). Only `MANAGER` users get in (RN-08); the token follows
 * backend ADR 0005: stored only after the role is known, discarded on any 401.
 */

export type SessionStatus = "checking" | "signedIn" | "signedOut" | "offline";

export type SignInOutcome = "signedIn" | "refused";

export type Session = {
  status: SessionStatus;
  user: AuthUser | null;
  canReadOfflineAlerts?: boolean;
  /** Rejects with the `HttpError` when the backend refuses or is unreachable. */
  signIn: (email: string, password: string) => Promise<SignInOutcome>;
  signOut: () => Promise<void>;
  /** Checks the stored session again, for example after going offline. */
  retry: () => Promise<void>;
  /**
   * Changes as soon as a session starts to end, before anything is deleted.
   * Work started under one value must not store data once it differs (MH-08).
   */
  sessionGeneration: () => number;
};

const SessionContext = createContext<Session | null>(null);

type State = Pick<Session, "status" | "user" | "canReadOfflineAlerts">;

const isManager = (user: AuthUser) => user.role === "MANAGER";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({
    status: "checking",
    user: null,
  });

  const generation = useRef(0);
  const sessionGeneration = useCallback(() => generation.current, []);

  // The single end of a session: Sair and every 401 (MA-07, MH-08).
  const endLocally = useCallback(async () => {
    generation.current += 1;
    await Promise.all([
      sessionToken.delete(),
      indicatorSnapshot.delete(),
      alertCache.delete().catch(() => undefined),
    ]);
    setState({ status: "signedOut", user: null });
  }, []);

  // Runs as a callback of the storage read, never synchronously in an effect.
  const verify = useCallback(
    async (token: string | null) => {
      if (!token) {
        setState({ status: "signedOut", user: null });
        return;
      }
      setState({ status: "checking", user: null });
      try {
        const user = await authApi.me();
        if (isManager(user)) setState({ status: "signedIn", user });
        else await endLocally();
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) {
          await endLocally();
        } else {
          setState({
            status: "offline",
            user: null,
            canReadOfflineAlerts:
              error instanceof HttpError && error.status === 0,
          });
        }
      }
    },
    [endLocally],
  );

  const check = useCallback(() => sessionToken.get().then(verify), [verify]);

  useEffect(() => {
    configureAuth({
      getToken: sessionToken.get,
      onUnauthorized: () => void endLocally(),
    });
    void check();
    return () => configureAuth(null);
  }, [check, endLocally]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { token, user } = await authApi.login(email, password);
    if (!isManager(user)) {
      await authApi.logout(token).catch(() => undefined);
      return "refused" as const;
    }
    await alertCache.delete().catch(() => undefined);
    await sessionToken.set(token);
    setState({ status: "signedIn", user });
    return "signedIn" as const;
  }, []);

  const signOut = useCallback(async () => {
    const token = await sessionToken.get();
    await endLocally();
    if (token) void authApi.logout(token).catch(() => undefined);
  }, [endLocally]);

  const value = useMemo<Session>(
    () => ({ ...state, signIn, signOut, retry: check, sessionGeneration }),
    [state, signIn, signOut, check, sessionGeneration],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session)
    throw new Error("useSession must be used within SessionProvider.");
  return session;
}
