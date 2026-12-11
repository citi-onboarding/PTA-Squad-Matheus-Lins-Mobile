# Green evidence for mobile task #43

F17 / US-017. Green authorized by the task owner.

```text
$ corepack pnpm test --runInBand src/features/manager-alerts/__tests__/alerts-navigation.test.tsx
Test Suites: 1 passed, 1 total
Tests:       9 passed, 9 total
Snapshots:   0 total
```

The nine Red scenarios and business assertions were retained. The refresh
test targets the visible Avisos refresh control, and cold-start tests await
React Native Testing Library cleanup before mounting another app instance.
HTTP remains mocked at the network boundary.
