## 1. SDD

- [x] 1.1 Write the task (`docs/tasks/manager-home-alerts-card-risk-date/task.md`), proposal, delta spec for MH-02, MH-03, and MH-05, and design.
- [x] 1.2 Validate the change with `openspec validate --strict`.

## 2. Red

- [ ] 2.1 Home view tests: four cards without "Por vendedor"; the "Avisos" card counts and split (3 / "2 contratos · 1 pedido", 1 / "1 contrato · 0 pedidos", 0 / "0 contratos · 0 pedidos"); title only while loading and on failure.
- [ ] 2.2 Route tests: the "Avisos" card opens Avisos, is a button named "Avisos", shows stored alerts offline, and drops one after a notice is handled.
- [ ] 2.3 Risco test: "Calculado em dd/mm/aaaa" on each item.
- [ ] 2.4 Run the narrowest tests and record that they fail on the assertions.

## 3. Green

- [ ] 3.1 `formatDate` in `src/shared/utils`; map `calculatedAt` in the indicators service; show it on each Risco item.
- [ ] 3.2 `useAlertsSummary` in `manager-alerts` (exported through `index.ts`); `useAlertsCount` derived from it.
- [ ] 3.3 Início: remove "Por vendedor", render the "Avisos" card from the `alerts` prop with navigation to Avisos; the route passes the summary.
- [ ] 3.4 Rerun the Red tests and the affected suites.

## 4. Refactor

- [ ] 4.1 Remove dead copy (`bySeller`, `emptyCard`) and simplify; rerun the tests.

## 5. Consolidation

- [ ] 5.1 Run format check, `pnpm verify`, coverage, and `pnpm build`.
- [ ] 5.2 Check Início, Avisos, and Risco in a real browser at 390 px with keyboard only, against the local API.
- [ ] 5.3 Write `docs/changes/manager-home-alerts-card-risk-date.md`.
- [ ] 5.4 Review with `citi-review-change`; prepare the PR into `develop` with `citi-prepare-pr`.
