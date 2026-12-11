# Red evidence for mobile task #43

F17 / US-017, based on mobile develop `4ac98a3`.

```text
$ corepack pnpm test --runInBand src/features/manager-alerts/__tests__/alerts-navigation.test.tsx
Test Suites: 1 failed, 1 total
Tests:       9 failed, 9 total
```

All nine tests reached the existing app. Seven failed on the missing contract customer text, one on the missing loading message, and one on the missing retrieval failure message. The first focused run located Avisos using a pattern that excluded the existing platform label suffix. The recorded run uses the same label lookup convention as the task #27 navigation tests.

`corepack pnpm exec openspec validate f17-manager-alerts --strict --no-interactive` reported that the change is valid.
