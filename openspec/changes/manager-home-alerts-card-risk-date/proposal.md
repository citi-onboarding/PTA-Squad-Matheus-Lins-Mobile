## Why

The homologation walkthrough of the manager app found that Início still shows
two placeholder cards ("Por vendedor" and "Avisos", both reading "Os dados
aparecerão aqui em breve.") and that Risco hides the date each churn risk was
calculated. US-016 does not ask for a per-seller card on the app, the alerts
already exist in the Avisos tab (US-017), and RN-20 requires the calculation
date for every churn risk shown. The client sees all three during the guided
test, before 12/12/2026.

## What Changes

- Remove the "Por vendedor" card from Início. **BREAKING** for the MH-02
  card list: four cards instead of five.
- The "Avisos" card on Início shows the number of pending alerts (contract
  notices plus orders awaiting finance) with the split "N contratos · N
  pedidos", from the same alerts the Avisos tab shows, and opens Avisos when
  tapped.
- Each customer on Risco shows "Calculado em dd/mm/aaaa" (RN-20).
- "Atualizar" (and pull to refresh) on Início also fetches the pending alerts
  again, so the "Avisos" card is as fresh as the other numbers (US-016).

Out of scope: any backend or API change; a per-seller breakdown in the app;
changes to the Avisos tab, its badge, or "Marcar como tratado"; changes to the
home numbers or their offline snapshot; the calculation date on
Início; the web dev-only "Cannot manually set color scheme" overlay.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `manager-home`: MH-02 (the card list drops "Por vendedor"; "Avisos" shows
  the alerts), MH-03 (the "Avisos" card opens Avisos, exposed as a button),
  MH-05 (each item shows the calculation date), and MH-06 (refresh on Início
  also fetches the alerts). MH-02, MH-05, and
  MH-06 are defined in `f16-manager-indicators` and MH-03 in `f17-manager-alerts`, both
  not archived yet; this change must be archived after them.

## Impact

- Code: `src/features/manager-home` (home cards, Risco item, service mapping of
  `calculatedAt`, copy), `src/features/manager-alerts` (a public summary of the
  pending alerts through its `index.ts`), `src/app/(app)/index.tsx` (passes the
  alerts summary into Início, keeping the features isolated, R2).
- API contract: none changed. Reads `calculatedAt` from `GET /churn-risks`,
  already returned by the backend; the alerts come from the requests the app
  already makes (`/contract-notices`, `/alerts/awaiting-finance`). No extra
  request.
- Navigation: the "Avisos" card navigates to the existing `/alerts` tab; no new
  route or deep link.
- Environment, security, privacy: none. Nothing new is stored on the device;
  no new data leaves the app.
- Accessibility: the "Avisos" card is a button named "Avisos" with a hint,
  like the "Clientes em risco" card; the date is plain text.
- Native build: not needed. JavaScript only; no `app.json`, plugin,
  permission, or native dependency change.
- Documentation: `docs/tasks/manager-home-alerts-card-risk-date/task.md` and
  `docs/changes/manager-home-alerts-card-risk-date.md`.
