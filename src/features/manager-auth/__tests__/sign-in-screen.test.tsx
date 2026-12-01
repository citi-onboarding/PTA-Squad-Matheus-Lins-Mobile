import {
  MANAGER,
  SELLER,
  callsTo,
  loginResponse,
  networkFailure,
  problemResponse,
} from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  act,
  fireEvent,
  renderWithProviders,
  screen,
  waitFor,
} from "@test/render";

import { SessionProvider } from "@/providers";
import { sessionToken } from "@/services/storage";

import { SignInScreen } from "..";

/**
 * manager-auth MA-01 to MA-04 and MA-10, as the user meets them on the sign-in
 * form. The session, the HTTP client, and storage run for real; only `fetch`
 * and the native secure store are faked.
 */

const fetchMock = mockFetch();

async function renderSignIn() {
  await renderWithProviders(
    <SessionProvider>
      <SignInScreen />
    </SessionProvider>,
  );
  await screen.findByRole("button", { name: "Entrar" });
}

async function fillIn(email: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText("E-mail"), email);
  await fireEvent.changeText(screen.getByLabelText("Senha"), password);
}

const submit = async () =>
  await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));

describe("SignInScreen", () => {
  describe("accessible form (MA-10)", () => {
    it("exposes labelled fields, a masked password, and the Entrar button", async () => {
      await renderSignIn();

      expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
      expect(screen.getByLabelText("Senha")).toHaveProp(
        "secureTextEntry",
        true,
      );
      expect(screen.getByRole("button", { name: "Entrar" })).toBeOnTheScreen();
    });
  });

  describe("validation (MA-02)", () => {
    it("asks for both fields and sends nothing when they are empty", async () => {
      await renderSignIn();

      await submit();

      expect(await screen.findByText("Informe o e-mail.")).toBeOnTheScreen();
      expect(screen.getByText("Informe a senha.")).toBeOnTheScreen();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("asks for a valid email and sends nothing", async () => {
      await renderSignIn();

      await fillIn("fernanda", "secret");
      await submit();

      expect(
        await screen.findByText("Informe um e-mail válido."),
      ).toBeOnTheScreen();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("keeps the button name, reports busy, and ignores a second press while signing in", async () => {
      await renderSignIn();
      let answer: (response: unknown) => void = () => {};
      fetchMock.mockReturnValueOnce(
        new Promise((resolve) => {
          answer = resolve;
        }),
      );

      await fillIn(MANAGER.email, "secret");
      // The press resolves only after sign-in finishes, so it is not awaited.
      const firstPress = submit();

      await waitFor(() =>
        expect(screen.getByRole("button", { name: "Entrar" })).toBeBusy(),
      );
      await submit();
      expect(callsTo(fetchMock, "/auth/login")).toHaveLength(1);

      await act(async () => {
        answer(problemResponse(401, "E-mail ou senha incorretos"));
        await firstPress;
      });
    });
  });

  describe("sign-in (MA-01)", () => {
    it("sends the trimmed email and stores the manager's token", async () => {
      await renderSignIn();
      fetchMock.mockResolvedValueOnce(loginResponse(MANAGER, "token-1"));

      await fillIn(`  ${MANAGER.email}  `, "secret");
      await submit();

      await waitFor(async () =>
        expect(await sessionToken.get()).toBe("token-1"),
      );
      const [[, init]] = callsTo(fetchMock, "/auth/login");
      expect(JSON.parse(init.body as string).email).toBe(MANAGER.email);
    });
  });

  describe("failures (MA-03)", () => {
    it("shows wrong credentials, keeps the email, and clears the password", async () => {
      await renderSignIn();
      fetchMock.mockResolvedValueOnce(
        problemResponse(401, "E-mail ou senha incorretos"),
      );

      await fillIn(MANAGER.email, "wrong");
      await submit();

      const message = await screen.findByText("E-mail ou senha incorretos");
      expect(message).toHaveProp("accessibilityRole", "alert");
      expect(screen.getByLabelText("E-mail")).toHaveDisplayValue(MANAGER.email);
      expect(screen.getByLabelText("Senha")).toHaveDisplayValue("");
      await expect(sessionToken.get()).resolves.toBeNull();
    });

    it("shows the no-connection message when the backend is unreachable", async () => {
      await renderSignIn();
      fetchMock.mockRejectedValueOnce(networkFailure());

      await fillIn(MANAGER.email, "secret");
      await submit();

      expect(
        await screen.findByText(
          "Sem conexão. Verifique sua internet e tente novamente.",
        ),
      ).toBeOnTheScreen();
    });

    it("shows the backend detail on too many attempts", async () => {
      await renderSignIn();
      fetchMock.mockResolvedValueOnce(
        problemResponse(
          429,
          "Muitas tentativas de login. Tente novamente em um minuto.",
        ),
      );

      await fillIn(MANAGER.email, "secret");
      await submit();

      expect(
        await screen.findByText(
          "Muitas tentativas de login. Tente novamente em um minuto.",
        ),
      ).toBeOnTheScreen();
    });

    it.each([
      ["a server error", () => problemResponse(500)],
      ["a 429 without detail", () => problemResponse(429)],
    ])("shows the generic message on %s", async (_, response) => {
      await renderSignIn();
      fetchMock.mockResolvedValueOnce(response());

      await fillIn(MANAGER.email, "secret");
      await submit();

      expect(
        await screen.findByText(
          "Não foi possível entrar agora. Tente novamente em instantes.",
        ),
      ).toBeOnTheScreen();
    });
  });

  describe("role refusal (MA-04)", () => {
    it("tells a seller the app is for management only", async () => {
      await renderSignIn();
      fetchMock
        .mockResolvedValueOnce(loginResponse(SELLER))
        .mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

      await fillIn(SELLER.email, "secret");
      await submit();

      expect(
        await screen.findByText("O acesso ao app é só para a gerência"),
      ).toBeOnTheScreen();
      await expect(sessionToken.get()).resolves.toBeNull();
    });
  });
});
