# Green evidence

Command (the same as Red):

```bash
pnpm test -- src/features/manager-home/__tests__/home-screen.test.tsx src/features/manager-home/__tests__/risk-screen.test.tsx src/features/manager-home/__tests__/home-alerts-card.test.tsx
```

Output (2026-12-11):

```text
Test Suites: 3 passed, 3 total
Tests:       55 passed, 55 total
```

Affected suites (`pnpm test -- src/features/manager-home src/features/manager-alerts`):

```text
Test Suites: 8 passed, 8 total
Tests:       96 passed, 96 total
```

Full suite (`pnpm test`): 30 suites, 254 tests passed. `pnpm typecheck` and `pnpm lint` clean.

Existing tests touched in this phase, test code only:

- The route tests found the Avisos tab by any accessible name starting with "Avisos". The home card is now also named "Avisos", so they matched two elements. `test/router.tsx` gains `getTab(name)`, which keeps only elements that report a selected state (tabs do, cards do not); `alerts-navigation.test.tsx` and `home-navigation.test.tsx` use it.
- `indicators-service.test.ts` expects the mapped `calculatedAt` in the at-risk customers.

## Review fix: Atualizar on Início refreshes the alerts card (MH-06)

`manager-alerts` exports `useAlertsRefresh()`; the Início route passes it to `HomeScreen` as `onRefreshAlerts`, and the home refresh (Atualizar, pull to refresh, Tentar novamente) runs it with the numbers refresh.

`pnpm test -- src/features/manager-home src/features/manager-alerts`:

```text
Test Suites: 8 passed, 8 total
Tests:       98 passed, 98 total
```
