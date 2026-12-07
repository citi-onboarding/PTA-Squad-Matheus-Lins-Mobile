## 1. SDD

- [x] 1.1 Archive `f16-manager-access` after the gates passed, so `manager-home` and `manager-auth` exist in `openspec/specs/` (confirmed by the task owner on 2026-12-07).
- [x] 1.2 Write the task in `docs/tasks/f16-manager-indicators/task.md` with the decisions of 2026-12-07.
- [x] 1.3 Write proposal, `manager-home` and `manager-auth` deltas, and design; run `pnpm exec openspec validate f16-manager-indicators --strict`.
- [x] 1.4 Write ADR 0002 for the Bricolage Grotesque font dependency.
- [ ] 1.5 Obtain explicit approval of the specification before starting Red.

## 2. Red

- [ ] 2.1 Add test infrastructure: indicator fixtures and a URL-routed `fetch` helper in `test/mocks/indicators.ts`; Reanimated test setup in `test/setup.ts` if needed.
- [ ] 2.2 Write the formatting tests in `src/shared/utils` (BRL, signed amount and percent, time, date and time) (D4).
- [ ] 2.3 Write the snapshot storage tests, native and web, including corrupt and unknown-version values (MH-07, D2).
- [ ] 2.4 Write the session provider tests: the snapshot is deleted on Sair, on a 401 during use, and on a 401 at start (MH-08).
- [ ] 2.5 Write the indicators service tests: the three URLs and the translation into counts (MH-02, MH-05).
- [ ] 2.6 Write the home tests: numbers, fall, no previous revenue, empty cards, loading, large values, fetch time, refresh, offline and error with and without a snapshot, one failing request, stored data holds no name (MH-02, MH-06, MH-07).
- [ ] 2.7 Write the Risco tests: list, seller without a name, empty, loading, offline, error, refresh; the at-risk card opens Risco (MH-03, MH-05, MH-06).
- [ ] 2.8 Write the presentation tests: same texts with reduced motion on and off for home, Risco, sign-in, and refusal; offline banner exposed as an alert; no text disables font scaling (MH-09, MA-11).
- [ ] 2.9 Write the tooling test that `app.json` uses the dark interface style and `canvas` for the splash and the adaptive icon (MA-11).
- [ ] 2.10 Run the narrowest commands (`pnpm test -- <path> -t "<name>"`, `pnpm test:tooling`), confirm each fails on its assertion, and record the evidence.
- [ ] 2.11 Explain Green in Brazilian Portuguese and obtain explicit approval before proceeding.

## 3. Green

- [ ] 3.1 Install `@expo-google-fonts/bricolage-grotesque` with `pnpm exec expo install`, pin it exactly; load the fonts and extend `tailwind.config.js` (D5).
- [ ] 3.2 Update `app.json` and render the light status bar (D8).
- [ ] 3.3 Add `src/shared/motion.ts` and the formatting utilities (D4, D6).
- [ ] 3.4 Add the snapshot storage and clear it in the session provider (D2).
- [ ] 3.5 Implement the indicators service and the two hooks (D1, D3).
- [ ] 3.6 Apply the v2 contracts to the shared components and add `HeroCard` and `ScreenHeader` (D7).
- [ ] 3.7 Implement Início and Risco with refresh, banners, and navigation; restyle the tab bar (D7).
- [ ] 3.8 Migrate sign-in, the refusal, and the start gates to v2 (MA-11).
- [ ] 3.9 Run the narrow tests until green, then `pnpm test`, `pnpm typecheck`, and `pnpm lint`; record the evidence.
- [ ] 3.10 Explain Refactor in Brazilian Portuguese and obtain explicit approval before proceeding.

## 4. Refactor

- [ ] 4.1 Improve structure without changing behavior: copy constants, shared fixtures, component names, tokens only (R6), accessibility props.
- [ ] 4.2 Rerun the affected tests and keep them green.

## 5. Consolidation

- [ ] 5.1 Run `pnpm format:check`, `pnpm verify` (typecheck, lint, tests, tooling, strict OpenSpec, skills), and `pnpm test:coverage`.
- [ ] 5.2 Run `pnpm build` and `pnpm run doctor`, because `app.json` and dependencies changed.
- [ ] 5.3 Verify by hand on the Android emulator and on web at two widths: manager numbers, Risco, the at-risk card, refresh, airplane mode with and without a snapshot, Sair, seller refused; default and largest font size; reduced motion on; TalkBack; dark splash; long names and large values. Record what was not tested.
- [ ] 5.4 Write `docs/changes/f16-manager-indicators.md` with the ADR evaluation and evidence; update the ADR index.
- [ ] 5.5 Review the branch against the repository rules and open the pull request to `develop`, declaring the new native build.
- [ ] 5.6 Obtain one approval and green CI.
- [ ] 5.7 After merge: archive the change after explicit confirmation, mark the change summary as shipped, and update the change and ADR indexes.
