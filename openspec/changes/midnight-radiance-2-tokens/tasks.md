## 1. SDD

- [x] 1.1 Write the proposal, the MW-07 delta and the design

## 2. Red

- [x] 2.1 Write the tooling tests: v2 roles by name, `-v2` names for changed values, v1 leaves unchanged (developer writes tests)
- [x] 2.2 Relax MW-01 to require every approved role instead of the same key list
- [x] 2.3 Run `pnpm test:tooling` and confirm the new tests fail on the assertion

## 3. Green

- [x] 3.1 Add the v2 keys to `src/styles/tokens.json`
- [x] 3.2 Run `pnpm test:tooling` until green

## 4. Refactor

- [x] 4.1 Keep the JSON ordered by group, v1 roles first; tests stay green

## 5. Consolidation

- [x] 5.1 Run `pnpm format:check`, `pnpm verify` (typecheck, lint, tests, tooling, `spec:validate`) and `pnpm test:coverage`
- [x] 5.2 Write `docs/changes/midnight-radiance-2-tokens.md` and the ADR decision
