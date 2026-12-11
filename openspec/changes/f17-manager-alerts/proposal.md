## Why

Give the commercial manager one place to see actionable contract notices and overdue finance decisions (task #43, F17, US-017).

## What Changes

- Fill the existing Avisos destination from task #27 with Contratos and Pedidos.
- Surface the combined count, support handling contract notices, and show the latest loaded alerts when offline.
- Keep order decisions in the existing finance workflow. Push notifications and authentication changes are out of scope.

## Capabilities

### New Capabilities

- `manager-alerts`: actionable contract and finance alerts for managers.

### Modified Capabilities

- `manager-auth`: allow a read-only alert snapshot when a verified stored manager session cannot be checked offline.
- `manager-home`: replace the Avisos placeholder in the signed-in navigation.

## Impact

The existing tab and deep link remain entry points. The feature uses the authenticated contract notice list and handling APIs and the new finance alert list. There are no new environment settings, native dependencies, device permissions, or native build requirements. The count and actions are accessible. The stored snapshot belongs to the verified active manager session and supports an offline restart. A change summary and device evidence will record the result.
