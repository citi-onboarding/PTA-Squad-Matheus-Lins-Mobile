import {
  FINANCE,
  ADMIN,
  MANAGER,
  SELLER,
  callsTo,
  loginResponse,
  meResponse,
  networkFailure,
  pending,
  problemResponse,
} from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { act, renderHook, waitFor } from "@test/render";

import { httpClient } from "@/services/http";
import { indicatorSnapshot, sessionToken } from "@/services/storage";

import { SessionProvider, useSession } from "../session-provider";

/**
 * manager-auth MA-01, MA-04 to MA-08: the session as the rest of the app sees
 * it. The network is faked at `fetch` and secure storage at the native module,
 * so the auth calls, the HTTP client, and the storage all run for real.
 */

const fetchMock = mockFetch();

async function mountSession() {
  const hook = await renderHook(() => useSession(), {
    wrapper: SessionProvider,
  });
  return hook.result;
}

async function mountSignedIn() {
  await sessionToken.set("token-1");
  fetchMock.mockResolvedValueOnce(meResponse(MANAGER));
  const result = await mountSession();
  await waitFor(() => expect(result.current.status).toBe("signedIn"));
  return result;
}

describe("session start (MA-05, MA-06)", () => {
  it("is signed out without a stored token and sends no request", async () => {
    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("restores a valid manager session", async () => {
    const result = await mountSignedIn();

    expect(result.current.user).toEqual(MANAGER);
  });

  it("is checking while the backend has not answered", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockReturnValueOnce(pending());

    const result = await mountSession();

    expect(result.current.status).toBe("checking");
    expect(result.current.user).toBeNull();
  });

  it("deletes an expired token and signs out", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockResolvedValueOnce(problemResponse(401));

    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("deletes a stored token whose user is not a manager", async () => {
    await sessionToken.set("token-7");
    fetchMock.mockResolvedValueOnce(meResponse(SELLER));

    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("is offline and keeps the token when the backend is unreachable", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockRejectedValueOnce(networkFailure());

    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("offline"));
    await expect(sessionToken.get()).resolves.toBe("token-1");
  });

  it("is offline and keeps the token when the backend fails with 5xx", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockResolvedValueOnce(problemResponse(503));

    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("offline"));
    await expect(sessionToken.get()).resolves.toBe("token-1");
  });

  it("restores the session on retry once the backend answers", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockRejectedValueOnce(networkFailure());
    const result = await mountSession();
    await waitFor(() => expect(result.current.status).toBe("offline"));

    fetchMock.mockResolvedValueOnce(meResponse(MANAGER));
    await act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe("signedIn"));
  });

  it("checks the session with the stored token as a Bearer credential (MA-07)", async () => {
    await mountSignedIn();

    const [[, init]] = callsTo(fetchMock, "/auth/me");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer token-1",
    );
  });
});

describe("sign-in (MA-01, MA-04)", () => {
  it("signs the manager in and stores her token", async () => {
    const result = await mountSession();
    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    fetchMock.mockResolvedValueOnce(loginResponse(MANAGER, "token-1"));

    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.signIn(MANAGER.email, "secret");
    });

    expect(outcome).toBe("signedIn");
    expect(result.current.status).toBe("signedIn");
    expect(result.current.user).toEqual(MANAGER);
    await expect(sessionToken.get()).resolves.toBe("token-1");
    const [[, init]] = callsTo(fetchMock, "/auth/login");
    expect(JSON.parse(init.body as string)).toEqual({
      email: MANAGER.email,
      password: "secret",
    });
  });

  it.each([SELLER, FINANCE, ADMIN])(
    "refuses $role, ends its session, and stores no token",
    async (user) => {
      const result = await mountSession();
      await waitFor(() => expect(result.current.status).toBe("signedOut"));
      fetchMock
        .mockResolvedValueOnce(loginResponse(user, "refused-token"))
        .mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

      let outcome: unknown;
      await act(async () => {
        outcome = await result.current.signIn(user.email, "secret");
      });

      expect(outcome).toBe("refused");
      expect(result.current.status).toBe("signedOut");
      await expect(sessionToken.get()).resolves.toBeNull();
      const [[, init]] = callsTo(fetchMock, "/auth/logout");
      expect((init.headers as Record<string, string>).Authorization).toBe(
        "Bearer refused-token",
      );
    },
  );

  it("still refuses when ending the refused session fails", async () => {
    const result = await mountSession();
    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    fetchMock
      .mockResolvedValueOnce(loginResponse(SELLER))
      .mockRejectedValueOnce(networkFailure());

    let outcome: unknown;
    await act(async () => {
      outcome = await result.current.signIn(SELLER.email, "secret");
    });

    expect(outcome).toBe("refused");
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("rejects with the HTTP error and stores no token when sign-in fails", async () => {
    const result = await mountSession();
    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    fetchMock.mockResolvedValueOnce(
      problemResponse(401, "E-mail ou senha incorretos"),
    );

    await act(async () => {
      await expect(
        result.current.signIn(MANAGER.email, "wrong"),
      ).rejects.toMatchObject({ status: 401 });
    });

    expect(result.current.status).toBe("signedOut");
    await expect(sessionToken.get()).resolves.toBeNull();
  });
});

describe("session end (MA-07, MA-08)", () => {
  it("signs out when an authenticated request is answered with 401", async () => {
    const result = await mountSignedIn();
    fetchMock.mockResolvedValueOnce(problemResponse(401));

    await act(async () => {
      await httpClient.get("/indicators").catch(() => undefined);
    });

    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("signs out, deletes the token, and ends the session on the backend", async () => {
    const result = await mountSignedIn();
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

    await act(() => result.current.signOut());

    expect(result.current.status).toBe("signedOut");
    expect(result.current.user).toBeNull();
    await expect(sessionToken.get()).resolves.toBeNull();
    const [[, init]] = callsTo(fetchMock, "/auth/logout");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer token-1",
    );
  });

  it("signs out even when the backend is unreachable", async () => {
    const result = await mountSignedIn();
    fetchMock.mockRejectedValueOnce(networkFailure());

    await act(() => result.current.signOut());

    expect(result.current.status).toBe("signedOut");
    await expect(sessionToken.get()).resolves.toBeNull();
  });
});

describe("stored numbers end with the session (MH-08)", () => {
  const SNAPSHOT = {
    revenue: {
      totalCents: 1234567,
      variationCents: 123456,
      variationPercent: 11.1,
    },
    overdueCount: 7,
    risk: { high: 3, medium: 9 },
    fetchedAt: "2026-12-07T17:32:00.000Z",
  };

  it("deletes the stored numbers when the manager signs out", async () => {
    const result = await mountSignedIn();
    await indicatorSnapshot.set(SNAPSHOT);
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

    await act(() => result.current.signOut());

    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("deletes the stored numbers when a request is answered with 401", async () => {
    const result = await mountSignedIn();
    await indicatorSnapshot.set(SNAPSHOT);
    fetchMock.mockResolvedValueOnce(problemResponse(401));

    await act(async () => {
      await httpClient.get("/dashboard/weekly-revenue").catch(() => undefined);
    });

    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("deletes the stored numbers when the stored session is rejected at start", async () => {
    await sessionToken.set("token-1");
    await indicatorSnapshot.set(SNAPSHOT);
    fetchMock.mockResolvedValueOnce(problemResponse(401));

    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("signedOut"));
    await expect(indicatorSnapshot.get()).resolves.toBeNull();
  });

  it("keeps the stored numbers when the app starts offline", async () => {
    await sessionToken.set("token-1");
    await indicatorSnapshot.set(SNAPSHOT);
    fetchMock.mockRejectedValueOnce(networkFailure());

    const result = await mountSession();

    await waitFor(() => expect(result.current.status).toBe("offline"));
    await expect(indicatorSnapshot.get()).resolves.toEqual(SNAPSHOT);
  });
});
