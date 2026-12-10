---
title: F16 Manager Indicators, At-Risk Customers, and Midnight Radiance 2
date: 2026-12-07
owners: []
tags:
  [f16, us-016, rn-13, rn-14, rn-17, manager-home, manager-auth, design-system]
related_specs:
  - openspec/specs/manager-home/spec.md
  - openspec/specs/manager-auth/spec.md
related_adrs: [ADR-0001, Web ADR-0003]
---

# F16 Manager Indicators, At-Risk Customers, and Midnight Radiance 2

## Objective

The manager follows sales from her phone (US-016 complete). Início shows the
week's revenue, its comparison with the previous week, how many customers are
overdue, and how many are at high or medium churn risk. Risco lists the
customers at risk. Pull to refresh fetches the numbers again from the portal
API, and without a connection the app shows the last numbers it fetched with
the time they were fetched.

Since 2026-12-05 the task also moves the whole app, including the screens F16
already shipped, to Midnight Radiance 2 mobile (`DESIGN.md`), with the dark
native configuration. This is task #27 of the Sprint 3 release guide.

## Scope

### Included

- Início: weekly revenue (hero value), comparison with the previous week in
  reais and percent, the number of overdue customers, and the number of
  customers at risk with the high and medium split. Tapping the at-risk card
  opens the Risco tab.
- Risco: the customers at high and medium risk, highest probability first,
  each with customer name, seller, band, and main reason.
- Pull to refresh on Início and Risco fetches the three endpoints again.
- Offline snapshot: the four home numbers and the fetch time are stored on the
  device; without a connection, Início shows the no-connection banner with
  those numbers and their fetch time.
- The snapshot is deleted when the session ends (Sair, or a 401).
- Midnight Radiance 2 mobile on every existing screen: sign-in, the
  management-only refusal, the checking and offline gate screens, the tab bar
  with Sair, Início, Risco, and Avisos.
- Fonts: Bricolage Grotesque 700 and 800 and Inter 700 and 800; the shared
  motion module with reduced-motion support.
- `app.json`: splash and Android adaptive icon background `#15072B`,
  `userInterfaceStyle` `"dark"`, light status bar.

### Out of scope / Non-goals

- Avisos content (F17): the tab and the home card stay empty.
- The "Por vendedor" card content: it stays empty (decision 2026-12-07).
- Registering a contact from the app (F27).
- Any backend or API change (#22 and #24 are done).
- The risk list offline: it is not stored on the device.
- New screens beyond those listed; the F04 `manager-workspace` demo feature.
- Changing an existing value in `src/styles/tokens.json`.
- Blur, linear-gradient, and haptics libraries.

## Rules and contract

| Item                        | Definition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fields                      | `GET /dashboard/weekly-revenue`: `totalCents`, `variationCents`, `variationPercent` (one decimal, `null` when the previous week had no revenue). `GET /dashboard/overdue-customers`: an array; the count is its length. `GET /churn-risks`: `items[]` with `customerName`, `seller { code, name \| null }`, `band` (`HIGH`, `MEDIUM`), `mainReason`. Amounts are integer cents shown as `R$ 1.234,56` (RN-13). Band labels: "Alto" and "Médio". A seller without a name shows the seller code. |
| Uniqueness                  | Not applicable. The app creates no records.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Listing                     | Risco keeps the API order (highest probability first) and shows every item returned. The default request returns only `HIGH` and `MEDIUM`; the app sends no filter.                                                                                                                                                                                                                                                                                                                            |
| Update                      | Not applicable. The app only reads.                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Deletion                    | Not applicable.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Errors                      | 401 on any request: the session ends and sign-in opens (existing MA-07). Network failure: the no-connection banner. Any other error: "Não foi possível atualizar agora." with the last numbers kept. Without stored numbers, Início shows the message and a "Tentar novamente" action, never zeros.                                                                                                                                                                                            |
| Navigation                  | The at-risk card on Início opens the Risco tab. Tabs and Sair keep their F16 behavior (MH-03).                                                                                                                                                                                                                                                                                                                                                                                                 |
| Offline and network failure | Início shows "Sem conexão. Mostrando os últimos números, buscados em dd/MM/yyyy HH:mm." with the stored numbers. Risco shows a no-connection message and "Tentar novamente", without a list. Pull to refresh retries. Requests keep the 15 s client timeout.                                                                                                                                                                                                                                   |
| Permissions                 | No device permission. The API refuses non-managers; the app keeps refusing them at sign-in (MA-04).                                                                                                                                                                                                                                                                                                                                                                                            |
| Platform differences        | Android and iOS store the snapshot in Expo SecureStore; web stores it in `sessionStorage`, like the session token. Pull to refresh uses the native `RefreshControl`; on web the refresh is also offered as a button. iOS cannot be verified on Windows.                                                                                                                                                                                                                                        |
| Persistence                 | Only the four home numbers (revenue, variation in cents and percent, overdue count, high and medium risk counts) and the fetch time. No customer name or personal data. Deleted when the session ends.                                                                                                                                                                                                                                                                                         |

### Visual rules (Midnight Radiance 2 mobile, `DESIGN.md`)

- No ambient canvas. Entrances animate only opacity and transform on the UI
  thread, once per screen or tab change, never on a refetch.
- No blur library: glass roles are drawn as solid colours.
- Reduced motion follows the operating system (PM decision in `DESIGN.md`);
  with it on, every screen shows the same information with no animation.
- Numbers appear at their final value; no count-up.
- Every status colour is paired with text; the selected tab is exposed to
  accessibility.

## Acceptance criteria

- [ ] Given the manager signed in, when she opens the app, then Início shows
      the weekly revenue, the comparison in reais and percent, the overdue
      customer count, and the at-risk count with high and medium.
- [ ] Given the previous week had no revenue, when Início opens, then the
      comparison shows the variation in reais and says there is no percent.
- [ ] Given Início, when the manager taps the at-risk card, then the Risco tab
      opens with customer, seller, band, and main reason for each customer.
- [ ] Given no customer at high or medium risk, when Risco opens, then it says
      so instead of an empty list.
- [ ] Given the app open, when the manager pulls to refresh, then the numbers
      are fetched again from the portal API.
- [ ] Given numbers fetched before and no connection, when the app opens, then
      Início shows the no-connection message and the last numbers with the
      time they were fetched.
- [ ] Given no stored numbers and no connection, when Início opens, then it
      shows the no-connection message and "Tentar novamente", never zeros.
- [ ] Given a server error, when the numbers are fetched, then the last numbers
      stay with the "Não foi possível atualizar agora." message.
- [ ] Given a 401 while fetching, when the request fails, then sign-in opens
      and the stored numbers are deleted.
- [ ] Given the manager taps Sair, when sign-in opens, then the stored numbers
      are deleted.
- [ ] Given a non-manager, when they try to sign in, then they are told the app
      is for management only (already delivered in #14).
- [ ] Given the app on Android and web, when the manager signs in, then
      sign-in, Início, Risco, and Avisos follow Midnight Radiance 2, at the
      default and the largest font size.
- [ ] Given reduced motion on in the device, when the app opens, then every
      screen shows the same information without animation.
- [ ] Given the app starting, when the splash appears, then it is already dark
      purple, with no light screen before it.

## Technical constraints

- Data comes only from the portal API (RN-14): `GET /dashboard/weekly-revenue`,
  `GET /dashboard/overdue-customers`, and `GET /churn-risks`.
- Expo SDK 58; Midnight Radiance 2 mobile (`DESIGN.md`, ADR 0001, web ADR
  0003). Values come from `tokens.json` keys (R6); new keys only, added in a
  pull request paired with web task #31.
- A new library only when Expo lacks what is needed. The font package needs an
  ADR (licence and dependency) and `pnpm exec expo install`, pinned exactly.
- `app.json` and the new font require a new native build: `pnpm build` and
  `pnpm run doctor`, declared in the pull request.
- Tests use the simulated API (`@test/mocks/http`); evidence on the Android
  emulator and on web, following "Verification before calling it done" in
  `DESIGN.md` (TalkBack, font size, reduced motion, loading, empty, error,
  offline, long names, large values).

## Context and references

- PRD: US-016, RN-13, RN-14, RN-17.
- Backend `main`: `src/modules/dashboard/dashboard.schemas.ts` and
  `src/modules/churn-risks/churn-risks.schemas.ts`.
- Specs: `openspec/specs/manager-home/spec.md` and
  `openspec/specs/manager-auth/spec.md` (from `f16-manager-access`, archived
  2026-12-07).
- [Design system](../../../DESIGN.md); the v1 record in
  `docs/design/midnight-radiance-v1-legacy.md`.
- Depends on: #14 (F16 sign-in, merged), #22 (dashboard API), #24 (churn
  risks API). Unblocks: nothing in this sprint.

## Pending decisions

None. Resolved with the task owner on 2026-12-07:

- [x] Snapshot storage: Expo SecureStore (web `sessionStorage`), numbers and
      fetch time only; no new dependency.
- [x] Risco offline: a no-connection message without the list; customer names
      are never stored on the device.
- [x] "Por vendedor" and "Avisos" home cards: kept, in their empty state.
- [x] Reduced motion: follows the operating system (`DESIGN.md` review record).
- [x] The snapshot is deleted on any session end (Sair and 401), not only on
      Sair, so a later sign-in never shows another session's numbers.
