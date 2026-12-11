# Refactor evidence for mobile task #43

F17 / US-017. The task owner approved the Green result and explicitly
authorized Refactor.

```text
$ corepack pnpm test --runInBand src/features/manager-alerts/__tests__/alerts-navigation.test.tsx
Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
```

Contract and finance cards now render separately from alerts orchestration.
The home navigation test exercises the current empty state using both HTTP
feeds. The former placeholder's font scaling, reduced motion, and safe-area
checks exercise the replacement Avisos screen. Storage tests cover a
multi-entry snapshot and preservation of the previous snapshot if a write
fails before publication.
