import { renderRouter, screen } from "expo-router/testing-library";

import { sessionToken } from "@/services/storage";

import { MANAGER, meResponse } from "./mocks/auth";

/**
 * Render the real route tree under `src/app`, starting at `initialUrl`.
 *
 * Route-level tests use this instead of `renderWithProviders`: the root layout
 * already mounts the app providers, so the app is exercised exactly as it
 * boots. Only external boundaries are faked (`fetch`, native modules).
 *
 * `renderRouter` renders asynchronously, so the render is awaited here and
 * the current pathname is exposed directly.
 */
export async function renderApp(initialUrl = "/") {
  const view = await renderRouter("./src/app", { initialUrl });
  return { getPathname: () => view.getPathname() };
}

/**
 * Open the app with a stored manager session that `GET /auth/me` accepts, and
 * wait for the home view. `fetchMock` comes from `mockFetch()`.
 */
export async function renderAppSignedIn(fetchMock: jest.Mock) {
  await sessionToken.set("token-1");
  fetchMock.mockResolvedValueOnce(meResponse(MANAGER));
  const app = await renderApp("/");
  // The header line starts with the greeting; the fetch time may follow.
  await screen.findByText(new RegExp(`^Olá, ${MANAGER.name.split(" ")[0]}`));
  return app;
}

/**
 * The signed-in tab whose accessible name starts with `name`. Tabs report a
 * selected state; the home cards that share a name with a tab ("Avisos") do
 * not, so they never match.
 */
export function getTab(name: string) {
  const tabs = screen
    .getAllByLabelText(new RegExp(`^${name}`))
    .filter((node) => node.props.accessibilityState?.selected !== undefined);
  if (tabs.length !== 1) {
    throw new Error(`Expected one "${name}" tab, found ${tabs.length}.`);
  }
  return tabs[0]!;
}

/**
 * Loading every route on the first render is slow on a cold Jest worker: about
 * 8 s alone, and past 20 s when the whole suite runs in parallel on a busy
 * machine. Later tests in the same file take well under a second.
 */
export const ROUTE_TEST_TIMEOUT_MS = 60_000;

export * from "expo-router/testing-library";
