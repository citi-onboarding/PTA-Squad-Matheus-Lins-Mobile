# Red evidence - f16-floating-tab-bar

Date: 2026-12-10. Windows, Node 26 with
`NODE_OPTIONS=--no-experimental-webstorage`.

Tests: a new `floating tab bar (MH-10)` block in
`src/features/manager-home/__tests__/home-navigation.test.tsx`, through the
real route tree (`renderAppSignedIn`):

- "floats as a rounded pill away from the screen sides and bottom": the bar is
  on `glass-strong`, absolute, `borderRadius` = `radius.pill`, `left`, `right`
  and `bottom` above 0, hairline border;
- "puts a primary-tint pill behind the selected tab only": Início, then Risco
  after a press;
- "ends every scrolling screen with room for the floating bar": every scroll
  view (Início and Risco) ends with `paddingBottom` at least the bar's height
  plus its bottom offset. Avisos is a centered empty panel without a scroll.

```text
$ pnpm exec jest src/features/manager-home/__tests__/home-navigation.test.tsx
  ● floating tab bar (MH-10) › floats as a rounded pill away from the screen sides and bottom
    Error: No tab bar on the glass-strong surface
  ● floating tab bar (MH-10) › puts a primary-tint pill behind the selected tab only
    -   "borderRadius": 999,
    +   "borderRadius": 0,
  ● floating tab bar (MH-10) › ends every scrolling screen with room for the floating bar
    Error: No tab bar on the glass-strong surface
Tests:       3 failed, 11 passed, 14 total
```

The bar is still the full-width `glass-bottom` strip, and the selected tab's
`primary-tint` background has square corners. The 11 earlier navigation tests
(tabs, roles, dark canvas) still pass.
