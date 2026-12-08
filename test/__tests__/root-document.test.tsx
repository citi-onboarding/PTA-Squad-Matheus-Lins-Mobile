import { ServerDocument } from "expo-router/build/server/ServerDocument";
import { renderToStaticMarkup } from "react-dom/server";

import RootDocument from "@/app/+html";

/**
 * The web HTML root (`src/app/+html.tsx`). Since Expo SDK 58 the server passes
 * the stylesheet, font, and JavaScript tags through the server document
 * context, and a custom root must render them: without the body nodes the page
 * ships no script and never hydrates. It lives here because a test file under
 * `src/app` would become a route.
 */

function render() {
  return renderToStaticMarkup(
    <ServerDocument
      data={{
        headNodes: [<meta key="head" name="injected-head" content="1" />],
        bodyNodes: [<script key="entry" src="/entry.js" defer />],
        htmlAttributes: { dir: "ltr" },
        bodyAttributes: { className: "server-body" },
      }}
    >
      <RootDocument>
        <div id="app" />
      </RootDocument>
    </ServerDocument>,
  );
}

describe("RootDocument (web)", () => {
  it("renders the server's head nodes inside head", () => {
    const head = /<head>(.*)<\/head>/s.exec(render())?.[1] ?? "";

    expect(head).toContain('name="injected-head"');
  });

  it("renders the server's body nodes after the app, so the bundle loads", () => {
    const body = /<body[^>]*>(.*)<\/body>/s.exec(render())?.[1] ?? "";

    expect(body).toMatch(/<div id="app"><\/div><script src="\/entry.js"/);
  });

  it("keeps Portuguese as the document language and applies server attributes", () => {
    const html = render();

    expect(html).toMatch(/<html[^>]*lang="pt-BR"/);
    expect(html).toMatch(/<html[^>]*dir="ltr"/);
    expect(html).toMatch(/<body[^>]*class="server-body"/);
  });

  // manager-auth MA-11, scenario "Dark page on web": the browser's default
  // white never shows while the fonts and the app load.
  it("paints the page in canvas before the first view", () => {
    expect(render()).toMatch(/<html[^>]*class="bg-canvas"/);
  });
});
