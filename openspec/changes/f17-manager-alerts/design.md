## Context

Task #27 provides signed-in navigation, an authenticated HTTP client, and Midnight Radiance 2 mobile components. Contract notices support recording a handling. The finance alert feed is read-only.

## Goals / Non-Goals

Reuse the existing session, navigation, and visual system. Keep API orchestration in the manager-alerts feature and reuse the backend eligibility rules. Order mutations and native changes are outside scope.

## Decisions

- Share the loaded alerts between Avisos and its signed-in tab label. Use the feature's public entry point and keep route files limited to navigation.
- Send contract handling through the existing authenticated client and remove the item only after confirmation.
- Reuse the existing refresh and status conventions.

## Risks / Trade-offs

Reuse the indicator snapshot lifecycle: load the prior snapshot, replace it after a successful read, and clear it when the session ends. Alert data includes customer and seller names. Persist it using the existing secure storage boundary on native and the existing per-tab session boundary on web. Keep the verified manager identity bound to that stored session. A native snapshot can exceed the practical size of one SecureStore entry, so bounded writes must not replace a readable snapshot with a partial one.

During an offline restart, expose only the cached alerts from the previously verified stored session through the existing connection state. Keep normal authenticated navigation gated by online session verification. A rejected or ended session cannot read the snapshot.
