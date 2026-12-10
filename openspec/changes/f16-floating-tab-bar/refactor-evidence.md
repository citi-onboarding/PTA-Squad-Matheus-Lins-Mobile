# Refactor evidence - f16-floating-tab-bar

Date: 2026-12-10. No further change: the bar's sizes, button and styles were
already gathered in `src/shared/floating-tab-bar.tsx` during Green (the lint
`max-lines` fix), and the layout only wires them.

```text
$ pnpm exec jest --forceExit
Test Suites: 24 passed, 24 total
Tests:       227 passed, 227 total
```
