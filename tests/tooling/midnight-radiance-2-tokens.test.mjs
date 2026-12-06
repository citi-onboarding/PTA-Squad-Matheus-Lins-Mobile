import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// MW-07: the token source offers the Midnight Radiance 2 roles (web DESIGN.md
// v2) under new names and keeps every approved v1 role (F04, web ADR 0003).
const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const actual = read("../../src/styles/tokens.json");
const v1 = read("./fixtures/tokens-v1.json");

function leaves(value, path = "") {
  if (value === null || typeof value !== "object") return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    leaves(child, path ? `${path}.${key}` : key),
  );
}

test("MW-07 offers the v2 colours by name", () => {
  assert.deepEqual(
    {
      "canvas-deep": actual.colors["canvas-deep"],
      "glass-top": actual.colors["glass-top"],
      "glass-bottom": actual.colors["glass-bottom"],
      "glass-strong": actual.colors["glass-strong"],
      hairline: actual.colors.hairline,
      "primary-tint": actual.colors["primary-tint"],
      "primary-ring": actual.colors["primary-ring"],
      "role-seller": actual.colors["role-seller"],
      "role-manager": actual.colors["role-manager"],
      "role-finance": actual.colors["role-finance"],
      "role-admin": actual.colors["role-admin"],
    },
    {
      "canvas-deep": "#0D041B",
      "glass-top": "#3A1C7294",
      "glass-bottom": "#1D0B3B8F",
      "glass-strong": "#291256F5",
      hairline: "#BDA4F524",
      "primary-tint": "#FFD8001F",
      "primary-ring": "#FFD80024",
      "role-seller": "#BDA4F5",
      "role-manager": "#FFD800",
      "role-finance": "#86EFAC",
      "role-admin": "#FDA4AF",
    },
  );
});

test("MW-07 offers the v2 gradients, elevations, text glow, blurs, and curves", () => {
  assert.equal(
    actual.gradients?.glass,
    "linear-gradient(160deg, {colors.glass-top}, {colors.glass-bottom})",
  );
  assert.equal(
    actual.gradients?.["energy-fill"],
    "linear-gradient(90deg, #E5BE00, #FFD800, #FFEA66)",
  );
  for (const role of [
    "card",
    "floating",
    "toast",
    "glow-primary-hover",
    "glow-nav-active",
    "glow-credit",
    "glow-dot",
  ])
    assert.equal(typeof actual.elevation?.[role], "string", role);
  assert.equal(
    actual.textShadow?.["glow-value"],
    "0 0 24px rgba(255,216,0,.35)",
  );
  assert.deepEqual(actual.blur, {
    glass: "14px",
    chrome: "18px",
    overlay: "8px",
  });
  assert.deepEqual(actual.easing, {
    standard: "cubic-bezier(.2, .8, .2, 1)",
    "in-out-cubic": "cubic-bezier(.65, 0, .35, 1)",
  });
});

test("MW-07 offers changed v2 values under -v2 names and new roles by name", () => {
  assert.deepEqual(
    {
      control: actual.radius["control-v2"],
      card: actual.radius["card-v2"],
      dialog: actual.radius["dialog-v2"],
      button: actual.radius.button,
      cardCompact: actual.radius["card-compact"],
    },
    {
      control: "14px",
      card: "28px",
      dialog: "24px",
      button: "999px",
      cardCompact: "20px",
    },
  );
  assert.equal(actual.typography.display?.fontSize, "32px");
  assert.equal(actual.typography.eyebrow?.fontSize, "11px");
  assert.equal(actual.typography["kpi-value"]?.fontSize, "26px");
  assert.equal(actual.typography["section-title-v2"]?.fontSize, "21px");
  assert.equal(actual.typography.chip?.fontWeight, 650);
  assert.equal(actual.motion.enter?.duration, "650ms");
  assert.equal(actual.motion.dialog?.duration, "300ms");
  assert.equal(actual.motion["tab-v2"]?.duration, "250ms");
  assert.equal(actual.motion["data-grow"]?.delay, "300ms");
});

test("MW-07 keeps every approved v1 role with its name and value", () => {
  const current = new Map(leaves(actual));
  assert.deepEqual(
    leaves(v1).filter(([path, value]) => current.get(path) !== value),
    [],
  );
});
