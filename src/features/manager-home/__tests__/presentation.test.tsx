import { mockFetch } from "@test/mocks/http";
import { serveApi } from "@test/mocks/indicators";
import { setReducedMotion } from "@test/mocks/reduced-motion";
import { renderWithProviders, screen } from "@test/render";
import { textsWithoutFontScaling, visibleTexts } from "@test/tree";
import type { ComponentType } from "react";

import { SessionProvider } from "@/providers";
import { sessionToken } from "@/services/storage";

import { AlertsScreen, HomeScreen, RiskScreen } from "..";

/**
 * manager-home MH-09: Midnight Radiance 2 never hides information behind
 * motion. With the operating system's reduced motion on, every signed-in
 * screen shows the same texts, and no text refuses the system font size.
 */

const fetchMock = mockFetch();

const SCREENS: [string, ComponentType, string][] = [
  ["Início", HomeScreen, "R$ 12.345,67"],
  ["Risco", RiskScreen, "Cliente alto 1"],
  ["Avisos", AlertsScreen, "Os avisos aparecerão aqui em breve."],
];

async function textsOf(Screen: ComponentType, ready: string) {
  await sessionToken.set("token-1");
  serveApi(fetchMock);
  const view = await renderWithProviders(
    <SessionProvider>
      <Screen />
    </SessionProvider>,
  );
  await screen.findByText(ready);
  const texts = visibleTexts();
  await view.unmount();
  return texts;
}

describe("reduced motion (MH-09)", () => {
  it.each(SCREENS)(
    "%s shows the same information with reduced motion on",
    async (_, Screen, ready) => {
      const withMotion = await textsOf(Screen, ready);

      setReducedMotion(true);
      const withoutMotion = await textsOf(Screen, ready);

      expect(withoutMotion).toEqual(withMotion);
      expect(withMotion.length).toBeGreaterThan(1);
    },
  );
});

describe("font scaling (MH-09)", () => {
  it.each(SCREENS)(
    "%s lets every text follow the system font size",
    async (_, Screen, ready) => {
      await sessionToken.set("token-1");
      serveApi(fetchMock);
      await renderWithProviders(
        <SessionProvider>
          <Screen />
        </SessionProvider>,
      );
      await screen.findByText(ready);

      expect(textsWithoutFontScaling()).toEqual([]);
    },
  );
});
