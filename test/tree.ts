import { act, fireEvent, screen } from "@testing-library/react-native";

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

/** The utility classes of an element, one per entry. */
export function classesOf(
  node: { props: Record<string, unknown> } | null | undefined,
): string[] {
  return String(node?.props.className ?? "")
    .split(/\s+/)
    .filter(Boolean);
}

type Ancestor = {
  props: Record<string, unknown>;
  parent: Ancestor | null;
};

/**
 * The scale the nearest animated ancestor applies. Reanimated's Jest runtime
 * keeps the live animated style on `jestAnimatedStyle`, so press feedback can
 * be read without a layout engine.
 */
export function animatedScaleOf(element: Ancestor): number | undefined {
  for (let node: Ancestor | null = element; node; node = node.parent) {
    const animated = node.props.jestAnimatedStyle as
      { value?: { transform?: Record<string, number>[] } } | undefined;
    const scale = animated?.value?.transform?.find(
      (step) => "scale" in step,
    )?.scale;
    if (scale !== undefined) return scale;
  }
  return undefined;
}

/** Press and hold an element until its press animation (200 ms) has ended. */
export async function holdPress(element: Parameters<typeof fireEvent>[0]) {
  await fireEvent(element, "pressIn");
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
}
