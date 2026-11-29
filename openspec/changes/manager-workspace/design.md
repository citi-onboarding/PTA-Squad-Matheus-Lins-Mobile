## Context

This foundation work is independent of the missing customer wireframe. See [task](../../../docs/tasks/manager-workspace/task.md), [design system](../../../DESIGN.md) and [ADR 0001](../../../docs/adr/0001-midnight-radiance.md).

## Goals / Non-Goals

**Goals**

- Midnight Radiance semantic tokens and the reusable catalog in DESIGN.md, including desktop or native layout, interactive states, and loading, empty, error, offline and permission-denied presentations.
- Accessibility, synthetic fixtures, automated scenarios and platform-specific visual evidence.
- Manager-only layout patterns and platform-appropriate equivalents for the shared catalog.

**Non-Goals**

- Production data integration, authentication, permission enforcement and financial calculation.
- Additional screens, native customer record routing and additional themes.

## Decisions

- Keep `src/styles/tokens.json` canonical for Tailwind 3 configuration and typed access. Keep native units, safe areas, font loading in the provider and Expo Router composition within current boundaries.
- Reuse the existing shared button API where compatibility permits and present fields, lists, dialogs and selection with native primitives. A responsive list is the native counterpart of portal tabular presentation. Keep minimum primary touch targets at 48 logical px.
- Use fixtures for manager snapshots and denied states. No new persistence or permissions. Keep the action bar clear of safe areas, content and the keyboard.
- Adopt Expo runtime font loading with approved font assets. A native config, plugin or module change would require an updated proposal and PR declaring a new build.

## Risks / Trade-offs

- Keep platform checks separate. An automated accessibility scan covers only detectable rules, so establish keyboard, assistive technology and real viewport evidence in addition to automated checks.
- Use paired reviews for token updates. Revisions must remain reproducible from committed files. Deferred package or build decisions follow ADR 0001.

## Requirement traceability

| Requirement | Reference                        | Evidence target                                                      |
| ----------- | -------------------------------- | -------------------------------------------------------------------- |
| MW-01       | Approved DESIGN.md, F04, PRD §10 | Native palette, typography and status labels                         |
| MW-02       | DESIGN.md component contracts    | Button, Input, Tabs and Toast                                        |
| MW-03       | PM states, F04, PRD §8           | LoadingIndicator, Alert, empty, error and denied fixtures            |
| MW-04       | RN-13 and DESIGN.md              | Card, responsive list, StatusBadge, CreditLimitCard and Timeline     |
| MW-05       | US-016, RN-08                    | Offline with and without snapshot, manager-only access               |
| MW-06       | DESIGN.md, US-016                | Native layout, Modal, MobileActionBar, safe area, back and text size |
