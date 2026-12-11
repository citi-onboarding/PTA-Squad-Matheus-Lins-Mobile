## 1. SDD

- [x] 1.1 Define offline restart and isolation behavior.

## 2. Red

- [x] 2.1 Write HTTP-boundary tests for both sections, the count, handling, refresh, empty, and offline behavior.
- [x] 2.2 Run the narrowest tests and record failing assertions.

## 3. Green

- [x] 3.1 Implement Avisos with shared Midnight Radiance 2 mobile components and rerun the Red tests.

## 4. Refactor

- [x] 4.1 Simplify the feature where necessary and rerun the affected tests.

## 5. Consolidation

- [x] 5.1 Run formatting, verification, coverage, export, and strict OpenSpec validation.
- [ ] 5.2 Verify on Android and web and document the actual evidence.

## 6. Review fix: count before opening Avisos (2026-12-11)

- [x] 6.1 Red: on Início after sign-in, the Avisos tab label shows the combined count.
- [x] 6.2 Green: load the cached and then the fetched alerts when the signed-in manager tabs mount.
- [x] 6.3 Refactor and rerun the alerts tests.
- [x] 6.4 Spec the single bottom divider of the tab headers (Android framed the whole heading area).
- [x] 6.5 Red, Green, and Refactor: an explicit `StyleSheet` divider below `ScreenHeader`, zero on the other sides.

Web verification is documented in the [change summary](../../../docs/changes/f17-manager-alerts.md). Manual Android verification remains pending.
