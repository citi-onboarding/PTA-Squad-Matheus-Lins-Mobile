import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const reference = readFileSync(
  new URL("../../DESIGN.md", import.meta.url),
  "utf8",
);
const actual = JSON.parse(
  readFileSync(
    new URL("../../src/styles/tokens.json", import.meta.url),
    "utf8",
  ),
);

test("MW-01 uses the approved primary, canvas, and surface colors", () => {
  assert.deepEqual(
    {
      primary: actual.colors.primary,
      canvas: actual.colors.canvas,
      surface: actual.colors.surface,
    },
    { primary: "#FFD800", canvas: "#15072B", surface: "#291256" },
  );
});

test("MW-01 preserves every approved color role", () => {
  const colors = reference.split("\ncolors:\n")[1].split("\ntypography:")[0];
  const expected = Object.fromEntries(
    [...colors.matchAll(/^  ([\w-]+): (['"])(#[\dA-F]+)\2$/gm)].map(
      ([, role, , hex]) => [role, hex],
    ),
  );

  assert.ok(Object.keys(expected).length > 20, "read the approved palette");
  for (const [role, hex] of Object.entries(expected)) {
    assert.equal(actual.colors[role], hex, role);
  }
});

test("MW-01 exposes the complete typography, radius, spacing, and motion roles", () => {
  const groups = {
    typography: "typography",
    rounded: "radius",
    spacing: "spacing",
    motion: "motion",
  };

  for (const [referenceGroup, tokenGroup] of Object.entries(groups)) {
    const lines = reference
      .split("\n" + referenceGroup + ":\n")[1]
      .split(/\n\w[\w-]*:/)[0];
    const roles = [...lines.matchAll(/^  ([\w-]+):/gm)].map(([, role]) => role);
    assert.ok(roles.length > 0, referenceGroup);
    // Every approved role is present; Midnight Radiance 2 adds roles under new
    // names (MW-07), so the token group may hold more keys than DESIGN.md.
    const present = Object.keys(actual[tokenGroup] ?? {});
    assert.deepEqual(
      roles.filter((role) => !present.includes(role)),
      [],
      referenceGroup,
    );
  }

  assert.equal(actual.typography["page-title"].fontFamily, "Manrope");
  assert.equal(actual.typography.body.fontFamily, "Inter");
});
