import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

/**
 * manager-auth MA-11 "Dark splash": the native configuration paints the
 * Midnight Radiance `canvas` before the first view, so the app never shows a
 * light screen, and the system bars use light content on the dark theme.
 */

const read = (path) =>
  JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"));

const { expo } = read("app.json");
const { colors } = read("src/styles/tokens.json");

const splashPlugin = expo.plugins.find(
  (plugin) => Array.isArray(plugin) && plugin[0] === "expo-splash-screen",
);

test("MA-11 uses the dark interface style", () => {
  assert.equal(expo.userInterfaceStyle, "dark");
});

test("MA-11 paints the splash with the canvas colour", () => {
  assert.ok(splashPlugin, "the expo-splash-screen plugin is configured");
  assert.equal(splashPlugin[1].backgroundColor, colors.canvas);
});

test("MA-11 paints the Android adaptive icon with the canvas colour", () => {
  assert.equal(expo.android.adaptiveIcon.backgroundColor, colors.canvas);
});

test("MA-11 uses light status bar content", () => {
  assert.equal(expo.androidStatusBar.barStyle, "light-content");
});
