import { screen } from "@testing-library/react-native";

/**
 * A rendered host element, as the test renderer serializes it.
 *
 * Some web-only layout and DOM rules cannot be observed under the iOS Jest
 * preset, but the props that cause them can: these helpers let a test inspect
 * every host element the screen rendered, for example to check which element
 * carries a padding class or which props reach an SVG.
 */
export type HostNode = {
  type: string;
  props: Record<string, unknown>;
  children: (HostNode | string)[] | null;
};

/** Every host element currently rendered, depth first. */
export function hostNodes(): HostNode[] {
  const found: HostNode[] = [];
  const visit = (node: unknown) => {
    if (!node || typeof node === "string") return;
    if (Array.isArray(node)) return node.forEach(visit);
    const host = node as HostNode;
    found.push(host);
    host.children?.forEach(visit);
  };
  visit(screen.toJSON());
  return found;
}

/** The text of every rendered `Text`, in order, to compare two renders. */
export function visibleTexts(): string[] {
  const textOf = (node: HostNode | string): string =>
    typeof node === "string"
      ? node
      : (node.children ?? []).map(textOf).join("");
  return hostNodes()
    .filter((node) => node.type === "Text")
    .map(textOf);
}

/** `Text` elements that refuse to follow the system font size. */
export function textsWithoutFontScaling(): HostNode[] {
  return hostNodes().filter(
    (node) => node.type === "Text" && node.props.allowFontScaling === false,
  );
}
