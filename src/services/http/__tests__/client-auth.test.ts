import { jsonResponse, mockFetch } from "@test/mocks/http";

import { configureAuth, httpClient } from "@/services/http";

/**
 * MA-07 — authenticated requests carry the session and end on 401
 * (backend ADR 0005). The session layer injects how to read the token and what
 * to do on 401; the client applies both to every request.
 */

const fetchMock = mockFetch();

const headersOf = (call: number) =>
  (fetchMock.mock.calls[call][1] as RequestInit).headers as Record<
    string,
    string
  >;

describe("httpClient auth (MA-07)", () => {
  afterEach(() => configureAuth(null));

  it("sends the stored session token as a Bearer credential", async () => {
    configureAuth({ getToken: async () => "abc", onUnauthorized: jest.fn() });
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await httpClient.get("/auth/me");

    expect(headersOf(0).Authorization).toBe("Bearer abc");
  });

  it("sends no Authorization header without a stored token", async () => {
    configureAuth({ getToken: async () => null, onUnauthorized: jest.fn() });
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await httpClient.post("/auth/login", { email: "a@b.c", password: "x" });

    expect(headersOf(0).Authorization).toBeUndefined();
  });

  it("reports a 401 on a request that carried the stored token", async () => {
    const onUnauthorized = jest.fn();
    configureAuth({ getToken: async () => "abc", onUnauthorized });
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await expect(httpClient.get("/auth/me")).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("does not report a 401 on a request sent without a token", async () => {
    const onUnauthorized = jest.fn();
    configureAuth({ getToken: async () => null, onUnauthorized });
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await expect(httpClient.post("/auth/login", {})).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it("keeps an explicit Authorization header and does not report its 401", async () => {
    const onUnauthorized = jest.fn();
    configureAuth({ getToken: async () => "stored", onUnauthorized });
    fetchMock.mockResolvedValueOnce(jsonResponse({}, { status: 401 }));

    await expect(
      httpClient.post("/auth/logout", undefined, {
        headers: { Authorization: "Bearer explicit" },
      }),
    ).rejects.toMatchObject({ status: 401 });
    expect(headersOf(0).Authorization).toBe("Bearer explicit");
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
