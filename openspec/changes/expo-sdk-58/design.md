## Context

The repository pins every dependency exactly (D8) and reviews them at each Expo
SDK release. `expo-doctor` on SDK 57 reported six patch mismatches. Expo Go on
iOS supports only the newest SDK, which is now 58.

## Goals / Non-Goals

**Goals:** run the app in the current Expo Go on iPhone; keep every gate green
with no source change in `src/`.

**Non-Goals:** lifting the Tailwind, TypeScript, ESLint, NativeWind, or pnpm
holds; adopting new SDK 58 features.

## Decisions

### D1. Upgrade through `expo install`, then re-resolve stale peers

- `pnpm exec expo install expo@58.1.1` and `--fix` choose the SDK 58 versions.
  The resulting `package.json` keeps exact pins, checked after the install.
- pnpm kept three auto-installed peers on SDK 57 versions
  (`@react-native/metro-config`, `@react-native/jest-preset`,
  `@expo/dom-webview`). They are re-resolved by adding and removing them, so
  `package.json` gains no new direct dependency and no unmet peer remains.

**Alternative rejected:** deleting `pnpm-lock.yaml` and reinstalling. It would
also move hundreds of unrelated transitive versions with no review.

### D2. Jest 30 follows `jest-expo@58`

`jest-expo@58` depends on the Jest 30 line, which is the trigger of D14. Jest 30
matches `.mjs` files, so `testPathIgnorePatterns` excludes `tests/tooling/`.

**Alternative rejected:** keeping Jest 29. It would mix two Jest majors in one
tree, the failure D14 describes.

### D3. Keep the holds

TypeScript 6.0.3, ESLint 9, Tailwind 3, and NativeWind 4.2.7 stay. ESLint 9
remains inside `eslint-config-expo@58` (`eslint >=8.10`), and
`react-native-css-interop` accepts Reanimated 4.7 (`>=3.6.2`).

## Risks / Trade-offs

- **[Gesture handler 3 is a major]** → The app only mounts
  `GestureHandlerRootView`; the suite and the three bundles pass. Gesture-heavy
  work later must read its migration guide.
- **[Open SDK 57 branches]** → They merge `develop` and rerun their gates.
- **[New native build]** → Declared in the pull request.

## Migration Plan

Merge to `develop`, then produce a new native build for testers. Rollback is
reverting the pull request together with its native build.

## Open Questions

None.
