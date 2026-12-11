---
title: Home Alerts Card and Churn Calculation Date
date: 2026-12-11
owners: []
tags: [us-016, us-017, rn-20, manager-home, manager-alerts, homologation-fix]
related_specs:
  - openspec/specs/manager-home/spec.md
  - openspec/changes/f16-manager-indicators/specs/manager-home/spec.md
  - openspec/changes/f17-manager-alerts/specs/manager-alerts/spec.md
related_adrs: []
---

# Home Alerts Card and Churn Calculation Date

## Objective

The homologation walkthrough of the manager app found three gaps on the home
view and on Risco:

- Início shows a "Por vendedor" card that only says "Os dados aparecerão aqui
  em breve.". US-016 does not ask for it on the app (the per-seller breakdown
  is the web dashboard, US-013), and a card with no data reads as unfinished
  work to the client.
- Início shows an "Avisos" card with the same placeholder, while the Avisos
  tab already loads the contract notices and the orders awaiting finance
  (US-017). The card should show those alerts and lead to them.
- Risco does not show when each churn risk was calculated, which RN-20
  requires for every risk shown ("faixa, motivo e data do cálculo"). The portal
  API already sends `calculatedAt` for every item.

## Scope

### Included

- Remove the "Por vendedor" card from Início.
- The "Avisos" card on Início shows the number of pending alerts (contract
  notices plus orders awaiting finance) and the split "N contratos · N
  pedidos", from the same alerts the Avisos tab shows, including the stored
  alerts when there is no connection.
- Tapping the "Avisos" card opens the Avisos tab; the card is exposed as a
  button named "Avisos".
- Each customer on Risco shows "Calculado em dd/mm/aaaa" with the calculation
  date of its risk.

### Out of scope / Non-goals

- Any backend or API change: `/contract-notices`, `/alerts/awaiting-finance`,
  and `/churn-risks` already return what is needed.
- A per-seller breakdown anywhere in the app.
- Changing the Avisos tab itself, its badge, or the "Marcar como tratado" flow.
- Changing the home numbers, the offline snapshot of the home numbers, or the
  refresh behavior of Início (MH-02, MH-06, MH-07) beyond the cards above.
- Showing the calculation date on the home view, or a churn probability.
- The web-only "Cannot manually set color scheme" dev overlay (reported
  separately).

## Rules and contract

| Item                        | Definition                                                                                                                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fields                      | Alerts card: total = contract notices + orders awaiting finance; split "N contrato(s) · N pedido(s)" with singular for 1. Risk item: `calculatedAt` (ISO date-time) shown as "Calculado em dd/mm/aaaa". |
| Uniqueness                  | Not applicable: nothing is created.                                                                                                                                                                     |
| Listing                     | Unchanged: Risco keeps the API order (MH-05).                                                                                                                                                           |
| Update                      | When the alerts change (fetched again, or a contract marked as handled on Avisos), the card shows the new numbers.                                                                                      |
| Deletion                    | Not applicable.                                                                                                                                                                                         |
| Errors                      | When no alerts have been loaded and none are stored (first fetch pending or failed), the card shows its title only, with no number.                                                                     |
| Navigation                  | Tapping the "Avisos" card opens the Avisos tab, as the "Clientes em risco" card opens Risco.                                                                                                            |
| Offline and network failure | Without a connection the card shows the stored alerts, as the Avisos tab does; with none stored it shows the title only.                                                                                |
| Permissions                 | Not applicable: no device permission.                                                                                                                                                                   |
| Platform differences        | None: same behavior on Android, iOS, and web.                                                                                                                                                           |
| Persistence                 | Nothing new is stored; the card reads the alerts the app already keeps.                                                                                                                                 |

## Acceptance criteria

- [ ] Given the manager opens Início, when the cards are shown, then they are
      "Faturamento da semana", "Clientes em atraso", "Clientes em risco", and
      "Avisos", in this order, and no "Por vendedor" card exists.
- [ ] Given the portal reports 2 contract notices and 1 order awaiting
      finance, when Início is shown, then the "Avisos" card shows "3" and
      "2 contratos · 1 pedido".
- [ ] Given the portal reports 1 contract notice and no order, when Início is
      shown, then the card shows "1" and "1 contrato · 0 pedidos".
- [ ] Given the portal reports no alert, when Início is shown, then the card
      shows "0" and "0 contratos · 0 pedidos".
- [ ] Given the alerts are still being fetched for the first time and none are
      stored, when Início is shown, then the "Avisos" card shows its title and
      no number.
- [ ] Given the alerts cannot be fetched and none are stored, when Início is
      shown, then the "Avisos" card shows its title and no number.
- [ ] Given there is no connection and alerts are stored on the device, when
      Início is shown, then the card shows the stored numbers.
- [ ] Given the manager marks a contract as handled on Avisos, when she returns
      to Início, then the card shows one alert less.
- [ ] Given Início is shown, when the manager taps the "Avisos" card, then the
      Avisos tab opens and is reported as selected.
- [ ] Given a screen reader, when it reaches the "Avisos" card, then the card is
      a button named "Avisos", without the numbers in its name.
- [ ] Given the API returns a risk calculated at 2026-12-06T15:00:00Z, when
      Risco lists that customer, then "Calculado em 06/12/2026" is shown in that
      customer's item.

## Technical constraints

- Respect R1–R7: features stay isolated (R2) and are imported through their
  `index.ts` (R3); the composition of the two features happens where the
  routes are declared.
- No new dependency, no `app.json` change: ships as JavaScript only.
- Tests in Jest and React Native Testing Library, network faked only through
  `@test/mocks/http` (`serveApi`), through `@test/render` and `@test/router`.
- Colors and fonts from `src/styles/tokens.json` (R6); the new texts in the
  existing copy modules.

## Context and references

- PRD US-016 (home numbers on the phone), US-017 (alerts on the app), RN-11,
  RN-20 (band, reason, and calculation date for every churn risk shown).
- manager-home MH-02, MH-03, MH-05 in `f16-manager-indicators` and
  `f17-manager-alerts` (both not archived yet).
- manager-alerts capability in `f17-manager-alerts`.
- Backend `GET /churn-risks` returns `calculatedAt` per item
  (`src/modules/churn-risks/churn-risks.routes.ts`).

## Pending decisions

None. The user confirmed on 2026-12-11: remove "Por vendedor", show the alerts
as a total with the contracts and orders split and open Avisos on tap, and show
"Calculado em dd/mm/aaaa" on each Risco item.
