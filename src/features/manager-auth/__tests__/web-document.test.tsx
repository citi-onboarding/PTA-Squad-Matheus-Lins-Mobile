import { render } from "@test/render";
import { type HostNode, hostNodes } from "@test/tree";

import RootDocument from "@/app/+html";
import { colors } from "@/styles/tokens";

/**
 * manager-auth MA-11, scenario "Dark page on web": the HTML document the web
 * build serves paints the page in `canvas` before the first view renders, so
 * the browser's default white never shows while the fonts load. Outside the
 * server, `useServerDocumentContext` returns an empty context, so the
 * document renders as is.
 */

const paintsCanvas = (node: HostNode | undefined) => {
  const classes = String(node?.props.className ?? "").split(/\s+/);
  const style = (node?.props.style ?? {}) as { backgroundColor?: string };
  return (
    classes.includes("bg-canvas") ||
    style.backgroundColor?.toUpperCase() === colors.canvas.toUpperCase()
  );
};

describe("dark page on web (MA-11)", () => {
  it("paints the page in canvas before the first view", async () => {
    await render(
      <RootDocument>
        <div />
      </RootDocument>,
    );

    const nodes = hostNodes();
    const html = nodes.find((node) => node.type === "html");
    const body = nodes.find((node) => node.type === "body");

    expect(html).toBeDefined();
    expect(body).toBeDefined();
    expect(paintsCanvas(html) || paintsCanvas(body)).toBe(true);
  });
});
