---
change_id: expo-sdk-58
date: 2026-12-03
status: in-progress
owners: []
tags: [dependencies, expo-sdk, ios, expo-go]
related_adrs: []
openspec_change: openspec/changes/expo-sdk-58/
---

# Upgrade to Expo SDK 58

## Objective

Run the manager app in the current Expo Go on iPhone, which supports only SDK
58, and clear the SDK version mismatches reported by `expo-doctor` (D8).

## Change made

- Expo SDK 57 to 58 through `pnpm exec expo install expo@58.1.1` and
  `pnpm exec expo install --fix`, with exact pins:
  - React Native 0.86.3 to 0.88.1; React and React DOM 19.2.3 to 19.3.0;
    `react-native-web` 0.21.2 to 0.21.4.
  - `react-native-gesture-handler` 2.32.0 to 3.3.0 (major), Reanimated 4.7.1,
    Worklets 0.13.0, Screens 4.30.1, Safe Area Context 5.11.1, SVG 15.16.0.
  - Every Expo module, `babel-preset-expo`, `eslint-config-expo`, and
    `jest-expo` on their SDK 58 versions; `@types/react` 19.3.3.
  - Jest 29.7.0 to 30.5.2 and `@types/jest` 30.0.0, following `jest-expo@58`
    (D14).
  - `expo-doctor` 1.21.9.
- Three auto-installed peers that pnpm had kept on SDK 57 versions were
  re-resolved without adding direct dependencies.
- `app.json` registers the `expo-status-bar` config plugin.
- `jest.config.js` ignores `tests/tooling/`, which Jest 30 would collect as
  `.mjs` tests.
- D14 now records Jest 30; `AGENTS.md`, `README.md`, and `openspec/config.yaml`
  name SDK 58 and React Native 0.88.

## Resulting behavior

Not applicable: the app behaves as before. The difference is where it runs: the
current Expo Go on iPhone opens it.

## Impact

- **Native build:** required. React Native, the Expo modules, and the new config
  plugin cannot ship as a JavaScript-only update.
- **Platforms:** Android, iOS, and web rebuild on the new runtime. The web
  bundle uses React DOM 19.3 and `react-native-web` 0.21.4 and still renders its
  static routes. The web portal repository is not affected, and
  `src/styles/tokens.json` is unchanged (ADR 0001).
- **Navigation, deep links, API, environment, permissions:** no change.
- **Open branches:** F16 (`feat/f16-manager-login`) and any other SDK 57 branch
  must merge `develop` and rerun their gates.
- **Rollback:** revert the pull request together with its native build.

## Validations executed

Run on 2026-12-03 on `chore/expo-sdk-58`:

- **`pnpm verify`:** exit 0. Typecheck, lint, 9 suites and 55 tests with no
  console warnings, 21 tooling tests, strict OpenSpec, and the skills check.
- **`pnpm test:coverage`:** exit 0 at 91.66% statements, 87.11% branches,
  87.03% functions, and 93.84% lines.
- **`pnpm format:check`:** all matched files formatted.
- **`pnpm run doctor`:** 20/20 checks passed; the six SDK 57 patch mismatches
  are gone.
- **`pnpm build`:** iOS, Android, and web bundles and 3 static web routes;
  `dist/index.html` renders "Área da gerência".
- **`pnpm exec openspec validate expo-sdk-58 --strict`:** valid.
- **Manual check:** not run yet. Opening the app in Expo Go on an iPhone is
  possible only after this upgrade, and is planned right after the merge.

## Related artifacts

- Proposal: [proposal.md](../../openspec/changes/expo-sdk-58/proposal.md)
- Specifications: Not applicable; no requirement changes (`skip_specs`).
- Design: [design.md](../../openspec/changes/expo-sdk-58/design.md)
- Tasks: [tasks.md](../../openspec/changes/expo-sdk-58/tasks.md)
- Decisions: D8 and D14 in
  [docs/architecture/decisions.md](../architecture/decisions.md).
- **ADR decision: Not applicable.** An SDK upgrade is the routine review D8
  already prescribes. It is reversible by reverting the pull request, changes
  no boundary or contract, and lifts none of the D1, D4, or D5 holds.

## Usage

Install with `pnpm install` and start with `pnpm start`. Open the app in the
current Expo Go, which must support SDK 58. Testers need a new native build.

## Implementation notes

- `react-native-gesture-handler` 3 is a major. The app only mounts
  `GestureHandlerRootView`; gesture work later must follow its migration guide.
- pnpm keeps auto-installed peers at their locked versions on upgrade. When an
  SDK upgrade leaves an unmet peer, add and remove that package to re-resolve
  it, instead of deleting the lockfile.
