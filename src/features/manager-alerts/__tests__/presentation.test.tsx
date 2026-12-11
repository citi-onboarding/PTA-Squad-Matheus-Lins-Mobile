import { jsonResponse, mockFetch } from "@test/mocks/http";
import { serveApi } from "@test/mocks/indicators";
import { setReducedMotion } from "@test/mocks/reduced-motion";
import { renderWithProviders, screen } from "@test/render";
import { hostNodes, textsWithoutFontScaling, visibleTexts } from "@test/tree";

import { SessionProvider } from "@/providers";
import { sessionToken } from "@/services/storage";

import { AlertsProvider, AlertsScreen } from "..";

const fetchMock = mockFetch();

async function renderAlerts() {
  await sessionToken.set("token-1");
  serveApi(fetchMock, {
    "/contract-notices": jsonResponse({
      items: [
        {
          contractId: 17,
          number: "CT-17",
          customerCode: "C17",
          customerName: "Cliente de contrato",
          endDate: "2026-12-30",
          noticeDeadline: "2026-12-09",
          status: "NOTICE_OVERDUE",
        },
      ],
    }),
    "/alerts/awaiting-finance": jsonResponse({ items: [] }),
  });
  const view = await renderWithProviders(
    <SessionProvider>
      <AlertsProvider>
        <AlertsScreen />
      </AlertsProvider>
    </SessionProvider>,
  );
  await screen.findByText("Cliente de contrato");
  return view;
}

const presentationText = () =>
  visibleTexts().map((text) =>
    text.replace(/(Atualizado às )\d{2}:\d{2}/, "$1HH:mm"),
  );

it("shows the same alert information with reduced motion on", async () => {
  const first = await renderAlerts();
  const text = presentationText();
  await first.unmount();
  setReducedMotion(true);
  await renderAlerts();

  expect(presentationText()).toEqual(text);
  expect(text.length).toBeGreaterThan(1);
});

it("lets all alert text follow the system font size", async () => {
  await renderAlerts();

  expect(textsWithoutFontScaling()).toEqual([]);
});

it("keeps content padding on an inner view for web safe areas", async () => {
  await renderAlerts();

  const padding = /\bp[xy]?-/;
  const nodes = hostNodes();
  const safeAreas = nodes.filter((node) => node.type === "RNCSafeAreaView");
  expect(safeAreas.length).toBeGreaterThan(0);
  for (const safeArea of safeAreas) {
    expect(String(safeArea.props.className ?? "")).not.toMatch(padding);
  }
  expect(
    nodes.some(
      (node) =>
        node.type !== "RNCSafeAreaView" &&
        padding.test(String(node.props.className ?? "")),
    ),
  ).toBe(true);
});
