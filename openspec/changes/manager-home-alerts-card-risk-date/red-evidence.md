# Red evidence

Command:

```bash
pnpm test -- src/features/manager-home/__tests__/home-screen.test.tsx src/features/manager-home/__tests__/risk-screen.test.tsx src/features/manager-home/__tests__/home-alerts-card.test.tsx
```

Output (failures, 2026-12-11), every one on an assertion, none on an import:

```text
  ● at-risk list (MH-05) › shows when each risk was calculated, in the item of that customer
    expect(received).toEqual(expected) // deep equality
  ● Avisos card on the home view (MH-02) › shows the pending alerts read from the portal
    Unable to find an element with text: 2 contratos · 1 pedido
  ● Avisos card on the home view (MH-02) › shows only the title while the alerts are being fetched
    Unable to find an element with accessibility hint: Abre a lista de avisos
  ● Avisos card on the home view (MH-02) › shows only the title when the alerts fail and none are stored
    Unable to find an element with accessibility hint: Abre a lista de avisos
  ● Avisos card on the home view (MH-02) › shows the stored alerts when there is no connection
    Unable to find an element with text: 1 contrato · 2 pedidos
  ● Avisos card on the home view (MH-02) › counts one alert less after a notice is marked as handled
    Unable to find an element with text: 2 contratos · 1 pedido
  ● Avisos card navigation (MH-03) › is a button named Avisos, without the numbers, that opens Avisos
    Unable to find an element with text: 2 contratos · 1 pedido
  ● weekly indicators (MH-02) › keeps four cards in order, without Por vendedor or a placeholder
    expect(received).toEqual(expected) // deep equality
  ● alerts card (MH-02) › shows the total and the split of contracts and orders
    Unable to find an element with text: 2 contratos · 1 pedido
  ● alerts card (MH-02) › uses the singular for one contract
    Unable to find an element with text: 1 contrato · 0 pedidos
  ● alerts card (MH-02) › shows zero when nothing is pending
    Unable to find an element with text: 0 contratos · 0 pedidos
  ● alerts card (MH-02) › shows only the title while no alerts are known
    Unable to find an element with accessibility hint: Abre a lista de avisos
Test Suites: 3 failed, 3 total
Tests:       12 failed, 43 passed, 55 total
```

The two route scenarios for the title-only card first passed by accident: the selector `button "Avisos"` matched the Avisos tab (a button on iOS). The card is now selected by its hint, "Abre a lista de avisos", and both fail.

## Review fix: Atualizar on Início refreshes the alerts card (MH-06)

Command: `pnpm test -- src/features/manager-home/__tests__/home-alerts-card.test.tsx -t "MH-06"`

```text
  ● Avisos card refresh (MH-06) › fetches the alerts again when Atualizar is used on Início
    Unable to find an element with text: 1 contrato · 0 pedidos
  ● Avisos card refresh (MH-06) › keeps the alerts it showed when the refresh has no connection
    expect(received).toBeGreaterThan(expected)
    Expected: > 1
    Received:   1
Tests:       2 failed, 16 passed, 18 total
```

Both fail on assertions: the card keeps the old numbers, and no new `/contract-notices` request is made. The offline test then cut only the alert requests, so its later "sem conexão" assertion could never hold; it was corrected to cut every request, as the scenario says, before Green. Its first assertion (a new alerts request) is unchanged.
