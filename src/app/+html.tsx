import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from "expo-router/html";
import type { PropsWithChildren } from "react";

const joinClasses = (...classes: (string | undefined)[]) =>
  classes.filter(Boolean).join(" ");

// Since Expo SDK 58 the server hands the stylesheet, font, and JavaScript tags
// to the HTML root through the server document context. Without the body
// nodes the page ships no script and never hydrates.
export default function RootDocument({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } =
    useServerDocumentContext();

  return (
    // Canvas from the first paint, before the fonts and the app load (MA-11).
    <html
      {...htmlAttributes}
      className={joinClasses("bg-canvas", htmlAttributes?.className)}
      lang="pt-BR"
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
