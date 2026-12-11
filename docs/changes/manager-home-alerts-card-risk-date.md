---
change_id: manager-home-alerts-card-risk-date
date: 2026-12-11
status: in-progress
owners: []
tags: [us-016, us-017, rn-20, manager-home, manager-alerts]
related_adrs: []
openspec_change: openspec/changes/manager-home-alerts-card-risk-date/
---

# Home alerts card and churn calculation date

## Objective

Close three gaps found in the homologation walkthrough of the manager app:
Início showed a "Por vendedor" card and an "Avisos" card that only read "Os
dados aparecerão aqui em breve.", and Risco did not show when each churn risk
was calculated (RN-20). The review added a fourth: Atualizar on Início must
refresh the new card too (MH-06, US-016).

## Change made

- Início drops the "Por vendedor" card (not part of US-016 on the app; the
  per-seller breakdown is the web dashboard, US-013).
- The "Avisos" card reads the pending alerts of the Avisos tab. `manager-alerts`
  exposes `useAlertsSummary()` through its `index.ts` (contracts and orders, or
  null while nothing is loaded or stored); `useAlertsCount` is derived from it.
  The Início route passes the summary into `HomeScreen` as the `alerts` prop, so
  the two features never import each other (R2) and no extra request is made.
- The card is a button named "Avisos" with the hint "Abre a lista de avisos"
  and navigates to `/alerts`, like the "Clientes em risco" card.
- Início refresh (Atualizar, pull to refresh, Tentar novamente) also runs
  `useAlertsRefresh()` from `manager-alerts`, passed by the route as
  `onRefreshAlerts` (MH-06).
- The indicators service keeps `calculatedAt` from `GET /churn-risks`; each Risco
  item shows "Calculado em dd/mm/aaaa" through the new `formatDate` in
  `src/shared/utils` (local time, built by hand like the other formatters).
- Test support: `getTab(name)` in `test/router.tsx` finds a tab by the selected
  state that tabs expose and cards do not, because the card and the tab now
  share the name "Avisos".

## Resulting behavior

- Início shows four cards: "Faturamento da semana", "Clientes em atraso",
  "Clientes em risco", and "Avisos". No placeholder text remains.
- With 2 contract notices and 1 order awaiting finance, the "Avisos" card shows
  "3" and "2 contratos · 1 pedido"; one of each kind is written in the singular
  ("1 contrato · 0 pedidos"); with nothing pending it shows "0" and "0 contratos
  · 0 pedidos".
- While the alerts are loading for the first time, or when they fail and none
  are stored, the card shows its title only.
- Without a connection, the card shows the alerts stored on the device.
- After a contract notice is marked as handled on Avisos, the card shows one
  alert less.
- Atualizar on Início fetches the alerts again with the numbers; without a
  connection the card keeps the alerts it showed.
- Tapping the card (or Enter on web with the keyboard) opens Avisos.
- Every Risco item shows "Calculado em dd/mm/aaaa".

## Impact

- Navigation: the card opens the existing `/alerts` tab; no new route or deep
  link.
- API: no contract change. `calculatedAt` was already returned; the card reuses
  the alerts requests the app already makes.
- Platforms: same behavior on Android, iOS, and web. Verified on web; iOS is not
  verifiable on Windows.
- Release: JavaScript only. No `app.json`, config plugin, permission, or native
  dependency change.
- Accessibility: a second element named "Avisos" exists on the signed-in screen
  (the card, a button with a hint, besides the tab "Avisos (N)").
- Compatibility: MH-02, MH-03, and MH-05 live in the unarchived changes
  `f16-manager-indicators` and `f17-manager-alerts`; archive this change after
  them.
- No backend, environment, security, or privacy impact; nothing new is stored on
  the device.

## Validations executed

- `pnpm test -- src/features/manager-home/__tests__/home-screen.test.tsx src/features/manager-home/__tests__/risk-screen.test.tsx src/features/manager-home/__tests__/home-alerts-card.test.tsx`
  - Red: `Tests: 12 failed, 43 passed, 55 total`, every failure on an assertion
    (`red-evidence.md`).
  - Green and Refactor: `Test Suites: 3 passed, 3 total`, `Tests: 55 passed, 55 total`.
- `pnpm format:check`: `All matched files use Prettier code style!`
- `pnpm verify` (typecheck, lint, test, test:tooling, spec:validate,
  skills:check): exit 0; `Test Suites: 30 passed, 30 total`, `Tests: 256 passed, 256 total`;
  OpenSpec `Totals: 9 passed, 0 failed (9 items)`, including
  `change/manager-home-alerts-card-risk-date`.
- `pnpm test:coverage --maxWorkers=2`: exit 0, `Tests: 256 passed, 256 total`;
  all files 93.12 % statements, 89.62 % branches, 91.7 % functions, 96.09 %
  lines; `home-screen.tsx`, `risk-screen.tsx`, `indicators-service.ts`, and
  `format.ts` at 100 %; `alerts-screen.tsx` 92.3 % statements and 88.88 % functions
  (uncovered: line 79, which predates this change, and the `noRefresh`
  fallback used only outside `AlertsProvider`).
- `pnpm build` and `pnpm run doctor`: Not applicable — the repository runs them
  when dependencies or `app.json` change, and neither changed.
- Browser check (web export, Chromium at 390 × 844, keyboard only, signed in as
  the manager against a local API at `develop` level on port 3017):
  - Início has no "Por vendedor" and no placeholder; the card shows "1" and
    "0 contratos · 1 pedido", matching the tab label "Avisos (1)".
  - The third Tab focuses the card (button "Avisos", visible focus ring); Enter
    opens `/alerts`.
  - Atualizar on Início sent 2 new alerts requests (2 before, 4 after) and the
    card kept "0 contratos · 1 pedido", which the portal still reported.
  - Risco: 69 items, each with "Calculado em 07/12/2026".
  - No horizontal scroll on Início or Risco; no page error.
  - The local API does not allow the 5173 origin, so the check ran with
    Chromium's web security disabled; the Docker API on port 3001 runs older
    code and answered 404 for these routes.

## Related artifacts

- Task: `docs/tasks/manager-home-alerts-card-risk-date/task.md`
- Proposal: `openspec/changes/manager-home-alerts-card-risk-date/proposal.md`
- Specs: `openspec/changes/manager-home-alerts-card-risk-date/specs/manager-home/spec.md`
- Design: `openspec/changes/manager-home-alerts-card-risk-date/design.md`
- Tasks: `openspec/changes/manager-home-alerts-card-risk-date/tasks.md`
- Evidence: `red-evidence.md`, `green-evidence.md`, `refactor-evidence.md` in the
  change folder
- ADR: Not applicable. Evaluation against `docs/adr/README.md`:
  - Durable system boundary or data contract: no — the API contract is
    unchanged, and the alerts summary is a read-only export inside the app.
  - Significant dependency or infrastructure provider: no — no dependency added.
  - Security, privacy, or compatibility invariant: no — nothing new is stored or
    sent; R2 is kept, not changed.
  - Recurring disagreement: no — the composition of two features in the route
    layer already exists (the tabs layout mounts `AlertsProvider`); the choice
    and its rejected alternatives are local and recorded in `design.md` D1.

## Usage

Not applicable: no configuration. The manager sees the changes on Início and
Risco after signing in.

## Implementation notes

- `HomeAlerts` (manager-home) mirrors `AlertsSummary` (manager-alerts) on
  purpose: sharing one type would make a feature import the other (R2).
- Route tests must find tabs with `getTab(name)` from `@test/router`; a label
  query starting with "Avisos" now matches both the tab and the card.
