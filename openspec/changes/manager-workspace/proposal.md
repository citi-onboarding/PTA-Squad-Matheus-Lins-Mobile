## Why

The manager app needs the same visual language as the commercial portal with safe, readable native interaction. PRD sections 8 and 10 and US-016 define where visual and state parity matters.

## What Changes

- Establish approved tokens, native layout and reusable presentations for the manager workspace.
- Represent offline, loading, empty, error and access-denied fixture states, including optional last-known values and time (US-016, RN-08, RN-13).
- Additional screens, a customer record route, auth, API integration and offline storage are outside this change.

## Capabilities

### New Capabilities

- `manager-workspace`: Manager Workspace Visual Foundation

### Modified Capabilities

None.

## Impact

- Keep existing navigation, deep links, API contracts and environment variables. Security and privacy boundaries follow RN-08 and RN-14. Evidence uses synthetic fixtures.
- Verify safe areas, scalable text, touch targets and assistive feedback on Android and web. Record available iOS coverage.
- The planned baseline uses the existing Expo SDK, runtime font loader and JS composition. Native dependencies, plugins, permissions or app config changes require separate approval, a new build and an updated proposal and PR.
- Update the catalog, platform evidence and change documentation.

[Task](../../../docs/tasks/manager-workspace/task.md) · [ADR 0001](../../../docs/adr/0001-midnight-radiance.md)
