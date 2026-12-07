import { SELLER, loginResponse } from "@test/mocks/auth";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { setReducedMotion } from "@test/mocks/reduced-motion";
import { fireEvent, renderWithProviders, screen } from "@test/render";
import { textsWithoutFontScaling, visibleTexts } from "@test/tree";

import { SessionProvider } from "@/providers";

import { SignInScreen } from "..";

/**
 * manager-auth MA-11: sign-in and the management-only refusal in Midnight
 * Radiance 2 show the same information with the operating system's reduced
 * motion on, and every text follows the system font size.
 */

const fetchMock = mockFetch();

const REFUSAL = "O acesso ao app é só para a gerência";

async function renderSignIn() {
  const view = await renderWithProviders(
    <SessionProvider>
      <SignInScreen />
    </SessionProvider>,
  );
  await screen.findByRole("button", { name: "Entrar" });
  return view;
}

async function signInAsSeller() {
  fetchMock
    .mockResolvedValueOnce(loginResponse(SELLER))
    .mockResolvedValueOnce(jsonResponse(null, { status: 204 }));
  await fireEvent.changeText(screen.getByLabelText("E-mail"), SELLER.email);
  await fireEvent.changeText(screen.getByLabelText("Senha"), "secret");
  await fireEvent.press(screen.getByRole("button", { name: "Entrar" }));
  await screen.findByText(REFUSAL);
}

describe("reduced motion (MA-11)", () => {
  it("shows the same sign-in with reduced motion on", async () => {
    const first = await renderSignIn();
    const withMotion = visibleTexts();
    await first.unmount();

    setReducedMotion(true);
    await renderSignIn();

    expect(visibleTexts()).toEqual(withMotion);
    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
    expect(screen.getByLabelText("Senha")).toBeOnTheScreen();
  });

  it("shows the refusal with reduced motion on", async () => {
    setReducedMotion(true);
    await renderSignIn();

    await signInAsSeller();

    expect(screen.getByText(REFUSAL)).toBeOnTheScreen();
  });
});

describe("font scaling (MA-11)", () => {
  it("lets every sign-in text follow the system font size", async () => {
    await renderSignIn();
    await signInAsSeller();

    expect(textsWithoutFontScaling()).toEqual([]);
  });
});
