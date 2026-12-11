# Refactor evidence

Changes, behavior unchanged:

- `copy.ts`: removed the unused `bySeller` and `emptyCard`; `alertsSplit` uses a small `count` helper for singular and plural.
- `home-screen.tsx`: the module comment of `HomeScreen` sits on the component again and names US-017; `HomeAlerts` explains why it mirrors `AlertsSummary` (R2).

Command (the same as Red and Green):

```bash
pnpm test -- src/features/manager-home/__tests__/home-screen.test.tsx src/features/manager-home/__tests__/risk-screen.test.tsx src/features/manager-home/__tests__/home-alerts-card.test.tsx
```

Output (2026-12-11):

```text
Test Suites: 3 passed, 3 total
Tests:       55 passed, 55 total
```

Affected suites (`pnpm test -- src/features/manager-home src/features/manager-alerts`): 8 suites, 96 tests passed. `pnpm typecheck` and `pnpm lint` clean.

## Review fix (MH-06)

`noRefresh` moved above `useAlertsRefresh` for reading order; behavior unchanged. Same command: `Test Suites: 8 passed, 8 total`, `Tests: 98 passed, 98 total`; `pnpm format:check` clean.
