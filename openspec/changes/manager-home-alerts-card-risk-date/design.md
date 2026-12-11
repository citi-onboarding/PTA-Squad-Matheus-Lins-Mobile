## Context

See proposal.md - Why. The alerts live in `manager-alerts`: `AlertsProvider`
(mounted by the signed-in tabs layout) fetches them on sign-in, falls back to
the alerts stored on the device, and updates them when a contract notice is
handled. Início lives in `manager-home`. R2 forbids one feature importing the
other, so Início cannot read the alerts context directly. Risco already
receives `calculatedAt` from `GET /churn-risks`, but the service drops it when
it maps the response.

## Goals / Non-Goals

**Goals:**

- One source of truth for the alerts: the card and the Avisos tab read the same
  state, so the numbers never disagree and no extra request is made.
- Keep R1–R7 intact.

**Non-Goals:**

- Moving the alerts state to `src/shared` or `src/providers`.
- Storing anything new on the device.

## Decisions

### D1. `manager-alerts` exposes a summary hook; the route composes it into Início

`manager-alerts` exports `useAlertsSummary()` from its `index.ts`, returning
`{ contracts: number; orders: number } | null` (null while nothing is loaded or
stored). The Início route (`src/app/(app)/index.tsx`) calls it and passes the
value to `HomeScreen` as an `alerts` prop. `HomeScreen` only renders it.

- Alternative: `HomeScreen` imports `useAlertsCount` from `manager-alerts`.
  Rejected: breaks R2 and R3 (a feature importing another feature).
- Alternative: move the alerts provider to `src/providers`. Rejected: larger,
  cross-cutting move of F17 code for a read-only need; the route layer already
  composes features (the tabs layout mounts `AlertsProvider`).
- Alternative: fetch the alerts again inside `manager-home`. Rejected: duplicate
  requests and two states that can disagree after "Marcar como tratado".

`useAlertsCount` stays and is computed from the same summary.

### D2. Card navigation mirrors the at-risk card

The "Avisos" card uses the same `GlassCard` `label`/`hint`/`onActivate` path as
"Clientes em risco", navigating to `/alerts`. Accessible name "Avisos", hint
"Abre a lista de avisos".

### D3. Calculation date formatted on the device

The service maps `calculatedAt` (ISO string) onto `AtRiskCustomer`, and the
screen formats it with a new `formatDate` in `src/shared/utils` (dd/mm/aaaa,
local time), next to `formatDateTime`. The scenario uses 15:00Z so the date is
the same in every Brazilian time zone and in UTC test runners.

## Risks / Trade-offs

- [MH-02 and MH-05 live in unarchived changes] → archive this change after
  `f16-manager-indicators` and `f17-manager-alerts`; noted in the proposal.
- [`HomeScreen` now needs the `alerts` prop] → the prop is optional; tests that
  render `HomeScreen` alone pass it explicitly, the route tests exercise the
  real composition.

## Migration Plan

JavaScript-only update; no data migration. Rollback is reverting the commit.
