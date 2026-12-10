import {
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
import {
  ROUTE_TEST_TIMEOUT_MS,
  act,
  fireEvent,
  renderApp,
  renderAppSignedIn,
  screen,
  waitFor,
} from "@test/router";
import { router } from "expo-router";

import { httpClient } from "@/services/http";
import { sessionToken } from "@/services/storage";

/**
 * manager-auth MA-04 to MA-08 and manager-home MH-03, MH-04 through the real
 * route tree: what opens on start, after sign-in, after a refusal, when the
 * session ends during use, and after sign-out.
 */

jest.setTimeout(ROUTE_TEST_TIMEOUT_MS);

const fetchMock = mockFetch();

const signInButton = () => screen.findByRole("button", { name: "Entrar" });

async function signInAs(email: string) {
  await fireEvent.changeText(screen.getByLabelText("E-mail"), email);
  await fireEvent.changeText(screen.getByLabelText("Senha"), "secret");
  await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
}

describe("app start (MA-05, MA-06, MH-04)", () => {
  it("opens sign-in without a stored token", async () => {
    const app = await renderApp("/");

    expect(await signInButton()).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/sign-in");
    expect(screen.queryByText("Esta semana")).toBeNull();
  });

  it("shows a labelled loading state while the session is checked", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockReturnValueOnce(pending());

    await renderApp("/");

    expect(await screen.findByLabelText("Carregando")).toBeOnTheScreen();
    expect(screen.queryByText("Esta semana")).toBeNull();
    expect(screen.queryByRole("button", { name: "Entrar" })).toBeNull();
  });

  it("opens the home view for a stored manager session", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockResolvedValueOnce(meResponse(MANAGER));

    const app = await renderApp("/");

    expect(await screen.findByText(/^Olá, Fernanda/)).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/");
  });

  it("opens sign-in and deletes an expired token", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockResolvedValueOnce(problemResponse(401));

    await renderApp("/");

    expect(await signInButton()).toBeOnTheScreen();
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("shows the no-connection screen, keeps the session, and retries", async () => {
    await sessionToken.set("token-1");
    fetchMock.mockRejectedValueOnce(networkFailure());

    await renderApp("/");

    expect(await screen.findByText("Sem conexão")).toBeOnTheScreen();
    expect(
      screen.getByText("Verifique sua internet e tente novamente."),
    ).toBeOnTheScreen();
    await expect(sessionToken.get()).resolves.toBe("token-1");

    fetchMock.mockResolvedValueOnce(meResponse(MANAGER));
    await fireEvent.press(
      screen.getByRole("button", { name: "Tentar novamente" }),
    );

    expect(await screen.findByText(/^Olá, Fernanda/)).toBeOnTheScreen();
  });
});

describe("sign-in and sign-out (MA-01, MA-04, MA-07, MA-08, MH-03)", () => {
  it("opens the home view on Início after the manager signs in", async () => {
    const app = await renderApp("/");
    await signInButton();
    fetchMock.mockResolvedValueOnce(loginResponse(MANAGER, "token-1"));

    await signInAs(MANAGER.email);

    expect(await screen.findByText(/^Olá, Fernanda/)).toBeOnTheScreen();
    expect(app.getPathname()).toBe("/");
    expect(screen.getByLabelText(/^Início/)).toBeSelected();
  });

  it("keeps a refused seller on sign-in without opening the home view", async () => {
    const app = await renderApp("/");
    await signInButton();
    fetchMock
      .mockResolvedValueOnce(loginResponse(SELLER, "token-7"))
      .mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

    await signInAs(SELLER.email);

    expect(
      await screen.findByText("O acesso ao app é só para a gerência"),
    ).toBeOnTheScreen();
    expect(screen.queryByText("Esta semana")).toBeNull();
    expect(screen.queryByLabelText(/^Início/)).toBeNull();
    expect(app.getPathname()).toBe("/sign-in");
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("opens sign-in when an authenticated request is answered with 401 during use", async () => {
    const app = await renderAppSignedIn(fetchMock);
    fetchMock.mockResolvedValueOnce(problemResponse(401));

    await act(async () => {
      await httpClient.get("/auth/me").catch(() => undefined);
    });

    expect(await signInButton()).toBeOnTheScreen();
    expect(screen.queryByText("Esta semana")).toBeNull();
    expect(app.getPathname()).toBe("/sign-in");
    await expect(sessionToken.get()).resolves.toBeNull();
  });

  it("returns to sign-in on Sair and cannot go back", async () => {
    const app = await renderAppSignedIn(fetchMock);
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

    await fireEvent.press(screen.getByLabelText(/^Sair/));

    expect(await signInButton()).toBeOnTheScreen();
    await expect(sessionToken.get()).resolves.toBeNull();
    await waitFor(() =>
      expect(callsTo(fetchMock, "/auth/logout")).toHaveLength(1),
    );
    await act(async () => {
      if (router.canGoBack()) router.back();
    });
    expect(screen.queryByText("Esta semana")).toBeNull();
    expect(app.getPathname()).toBe("/sign-in");
  });

  it("returns to sign-in on Sair even without connection", async () => {
    await renderAppSignedIn(fetchMock);
    fetchMock.mockRejectedValueOnce(networkFailure());

    await fireEvent.press(screen.getByLabelText(/^Sair/));

    expect(await signInButton()).toBeOnTheScreen();
    await expect(sessionToken.get()).resolves.toBeNull();
  });
});
