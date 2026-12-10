# Green evidence - f16-floating-tab-bar

Date: 2026-12-10. Windows, Node 26 with
`NODE_OPTIONS=--no-experimental-webstorage`. Jest runs with `--forceExit`
(the suite's known "worker process has failed to exit" notice).

## Production changes

- `src/shared/floating-tab-bar.tsx` (new): the bar sizes in one place
  (`FLOATING_TAB_BAR`: 64 px tall, 16 px from each side, 12 px above the bottom
  safe area), `useTabBarBottom`, `useTabBarClearance`, `PillTabButton` (the
  default `PlatformPressable` with a pill radius, because the library draws
  the active background on the button with a fixed 0 radius) and
  `floatingTabBarStyles` (absolute pill on `glass-strong`, hairline border,
  DESIGN.md floating shadow: iOS shadow, Android elevation).
- `src/app/(app)/_layout.tsx`: the tabs use those styles, the pill button,
  labels below icons and `safeAreaInsets={{ bottom: 0 }}` (the bar floats
  above the safe area instead of padding it).
- `home-screen.tsx`, `risk-screen.tsx`: `contentContainerStyle` gains
  `paddingBottom: useTabBarClearance()`.
- `DESIGN.md`: the tab bar section and the "2 — Bar" elevation row.

## Test correction during Green

The Red test "ends every scrolling screen with room for the floating bar" read
the scroll view's first child, which is the refresh control under the Jest
renderer, so it got `NaN`. A debug render showed the scroll view's
`contentContainerStyle` with `{"paddingBottom":92}`; the test now reads that
prop. With the production files temporarily restored to `develop`, the three
MH-10 tests fail again (`3 failed, 11 skipped`); with the change they pass.

## Same tests and the whole suite

```text
$ pnpm exec jest src/features/manager-home/__tests__/home-navigation.test.tsx --forceExit
Tests:       14 passed, 14 total

$ pnpm exec jest --forceExit
Test Suites: 24 passed, 24 total
Tests:       227 passed, 227 total

$ pnpm typecheck
(no errors)

$ pnpm lint
(no warnings)
```

The first lint run flagged `max-lines` (100 > 80) in `_layout.tsx`; the
button and the styles moved to `src/shared/floating-tab-bar.tsx`, and the
suite was rerun (227 passed).

## Web cycle found in the visual check (2026-12-10)

The phone check in Expo Go (task owner, iPhone) looked right. On the web build
(`expo export --platform web`, API answered by Playwright with fictional data)
the bar had 16 px on the left and 0 on the right: the library's bar style also
sets the logical `start: 0` and `end: 0`, which win over `left`/`right` on web.

- **Red:** the bar test also expects `start` = `left` and `end` = `right`.

  ```text
  $ pnpm exec jest src/features/manager-home/__tests__/home-navigation.test.tsx -t "MH-10" --forceExit
      Expected: 16
      Received: 0
  Tests:       1 failed, 11 skipped, 2 passed, 14 total
  ```

- **Green:** `floatingTabBarStyles.bar` sets `start` and `end` to the same
  16 px.

  ```text
  $ pnpm exec jest --forceExit
  Test Suites: 24 passed, 24 total
  Tests:       227 passed, 227 total
  ```

Rerun on the web build: the bar is 16 px from both sides and 12 px from the
bottom at 390 and 768 px, `999px` radius, no horizontal overflow; the four
tabs work with the keyboard (Risco selected with Enter); scrolled to the
bottom, the last card on Início ends above the bar.

Axe on the web build, after the entry animation: one violation, not from the
bar: `label-content-name-mismatch` on the "Clientes em risco" card of Início
(its accessible name omits the visible numbers; F16, outside this change).

## Review corrections (citi-review-change, 2026-12-10)

- **Red** (tests first):
  - the bar test finds the bar as the parent of the library's `tablist` (not
    by colour), checks `glass-strong`, and checks that every tab slot keeps a
    48 px minimum height;
  - a new route test renders with font scale 2 and expects a taller bar and
    screen room that still covers it;
  - a new unit test, `src/shared/__tests__/floating-tab-bar.test.tsx`, checks
    the sizes under a 34 px home indicator: bottom = 34 + 12, height 64 at
    font scale 1, taller at 2, clearance covering both. (Route tests run with
    the real `initialWindowMetrics`, which is 0 under Jest, so the safe area
    is checked here.)

  ```text
  $ pnpm exec jest src/shared/__tests__/floating-tab-bar.test.tsx src/features/manager-home/__tests__/home-navigation.test.tsx -t "MH-10" --forceExit
      TypeError: (0 , _floatingTabBar.useTabBarHeight) is not a function
      Expected: > 64
      Received:   64
  Tests:       4 failed, 11 skipped, 3 passed, 18 total
  ```

- **Green:**
  - `useTabBarHeight`: 64 px plus 14 px per step of font scale above 1; the
    bar and `useTabBarClearance` use it;
  - shadow from tokens: iOS `shadowColor` `canvas-deep`, web `boxShadow`
    `elevation.floating` (a new colour token was not added: the tooling tests
    compare the exact palette shared with the web portal);
  - `scrollIndicatorInsets={{ bottom: clearance }}` on Início and Risco;
  - DESIGN.md: the `glass-bottom` and `glass-strong` roles, the component
    table row, the toast position (`useTabBarClearance()`), and the file path.

  ```text
  $ pnpm exec jest --forceExit
  Test Suites: 25 passed, 25 total
  Tests:       231 passed, 231 total
  $ pnpm test:tooling
  ℹ pass 29
  ℹ fail 0
  ```

  (The first unit-test run failed to typecheck: `renderHook` returns a promise
  in this testing-library version, so the helper became async.)

- Web build rechecked: 16 px from both sides at 390 and 768 px, no overflow,
  keyboard selection, last card above the bar.
- Not changed: the Android ripple (`android_ripple: { borderless: true }`
  from the library may spread beyond the pill); it needs an Android device to
  check and is listed in the pull request.
