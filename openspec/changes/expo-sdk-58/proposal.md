## Why

The current Expo Go on the App Store runs only SDK 58, and iOS cannot install an
older Expo Go. The manager app is on SDK 57, so it cannot be opened on an iPhone
for manual checks, and the iPhone is the app's reference device. Upgrading now
also clears the SDK patch mismatches that `expo-doctor` reported since F04 (D8).

## What Changes

- Upgrade Expo SDK 57 to 58 with `pnpm exec expo install expo@58.1.1` and
  `pnpm exec expo install --fix`, pinned exactly (D8): React Native 0.86.3 to
  0.88.1, React and React DOM 19.2.3 to 19.3.0, `react-native-web` 0.21.2 to
  0.21.4, and every Expo module to its SDK 58 version.
- **Major upgrades inside the SDK matrix:** `react-native-gesture-handler` 2 to
  3, and Jest 29 to 30 with `@types/jest` 30, because `jest-expo@58` is on the
  Jest 30 line (D14 trigger).
- `app.json` registers the `expo-status-bar` config plugin, added by
  `expo install` for SDK 58.
- `jest.config.js` ignores `tests/tooling/`, which Jest 30 would otherwise
  collect as `.mjs` tests; those run with `node --test`.
- `expo-doctor` 1.21.8 to 1.21.9.
- Holds unchanged: Tailwind 3 (D1), TypeScript 6.0.3 (D4), ESLint 9 (D5),
  NativeWind 4.2.7, pnpm 10 (D14).
- Documentation: D14 rewritten for Jest 30; the SDK version in `AGENTS.md`,
  `README.md`, and `openspec/config.yaml`.

Non-goals: no product behavior, route, API, or copy change; no new permission;
no change to `src/`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The upgrade changes no requirement, so `.openspec.yaml` sets
`skip_specs: true`.

## Impact

- **Native build:** required. The React Native, Expo module, and config plugin
  changes cannot ship as a JavaScript-only update.
- **Platforms:** Android, iOS, and web all rebuild on the new runtime; web uses
  React DOM 19.3 and `react-native-web` 0.21.4. The web portal repository is
  not affected, and `src/styles/tokens.json` is unchanged (ADR 0001).
- **Navigation, deep links, API, environment, security, privacy,
  accessibility:** no change.
- **Open branches:** branches started on SDK 57, such as F16, must merge
  `develop` and rerun their gates before merging.
- **Documentation:** change summary in `docs/changes/expo-sdk-58.md`.
