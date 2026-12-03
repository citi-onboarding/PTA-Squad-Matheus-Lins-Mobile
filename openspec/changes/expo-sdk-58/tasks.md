## 1. SDD

- [x] 1.1 Write the proposal and design; set `skip_specs: true`, because no requirement changes.

## 2. Red

- [x] 2.1 Developer tests: not applicable as new tests, because no behavior changes. The existing suite, the tooling tests, and the three export bundles are the regression net, and they run before and after the upgrade.

## 3. Green

- [x] 3.1 Upgrade with `pnpm exec expo install expo@58.1.1` and `pnpm exec expo install --fix`; keep exact pins.
- [x] 3.2 Re-resolve the stale auto-installed peers until no unmet peer remains.
- [x] 3.3 Ignore `tests/tooling/` in Jest 30.

## 4. Refactor

- [x] 4.1 Not applicable: no source change in `src/`.

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify`, and `pnpm test:coverage`.
- [x] 5.2 Run `pnpm run doctor` and `pnpm build`, because dependencies and `app.json` changed.
- [x] 5.3 Update D14, the SDK version in the guides, and write `docs/changes/expo-sdk-58.md`.
- [ ] 5.4 Open the app in Expo Go on an iPhone and on Android after merging.
- [ ] 5.5 Obtain one approval and green CI.
- [ ] 5.6 After merge: mark the change summary as shipped, update the changes index, and archive only after explicit confirmation immediately before moving the change.

Evidence (2026-12-03), on the upgraded tree:

- `pnpm verify` exited 0: typecheck, lint, 9 suites and 55 tests with no console warnings, 21 tooling tests, strict OpenSpec, and the skills check.
- `pnpm test:coverage` exited 0: 91.66% statements, 87.11% branches, 87.03% functions, and 93.84% lines.
- `pnpm format:check`: all matched files formatted.
- `pnpm run doctor`: 20/20 checks passed, with no SDK version mismatch.
- `pnpm build` exported iOS, Android, and web bundles and 3 static web routes; `dist/index.html` renders "Área da gerência".
- The first `pnpm verify` failed only because Jest 30 collected `tests/tooling/*.test.mjs`; task 3.3 fixed it.
