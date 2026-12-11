---
title: Manager alerts
date: 2026-12-10
owners: []
tags: [f17, us-017, sprint-3]
related_specs: [manager-home, manager-alerts]
related_adrs: []
---

# Manager alerts

## Objective

Deliver the mobile portion of task #43 (F17, US-017) within the signed-in manager workspace from task #27.

## Scope

### Included

The Avisos tab lists actionable contract notices and finance alerts, displays their combined count, supports contract notice handling, refresh, and an offline view of the latest data.

### Out of scope / Non-goals

Order approval, refusal, and editing. Push notifications. Changes to contract rules, manager authentication, or task #29.

## Rules and contract

| Item                        | Definition                                                                                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fields                      | Contracts show customer, notice deadline, and status (RN-11). Orders show customer, seller, total in BRL (RN-13), and the wait reported by the API (RN-12).      |
| Uniqueness                  | Contract ID and order ID distinguish items within their own sections.                                                                                            |
| Listing                     | Use GET `/contract-notices` and GET `/alerts/awaiting-finance`; the API decides eligibility.                                                                     |
| Update                      | POST `/contract-notices/{contractId}/handled` records handling (RN-11). Update the view after confirmation.                                                      |
| Deletion                    | Not applicable.                                                                                                                                                  |
| Errors                      | Display failed reads with retry. Keep a notice visible when its handling fails.                                                                                  |
| Navigation                  | Reuse the signed-in Avisos tab from task #27 and expose the current count in its label.                                                                          |
| Offline and network failure | Show the last successful data with its update time and a connection message. Handling requires a connection.                                                     |
| Permissions                 | Manager session only (RN-08). No device permissions.                                                                                                             |
| Platform differences        | Pull to refresh on native; accessible refresh action on web.                                                                                                     |
| Persistence                 | Persist the last successful snapshot for the verified manager and active stored session. Restore it after an offline restart and clear it when the session ends. |

## Acceptance criteria

- [ ] Given actionable contracts and overdue orders, when the manager opens Avisos, then both sections display their respective details and the tab shows the combined count.
- [ ] Given a pending notice, when the server confirms its handling, then it leaves the list and the count decreases.
- [ ] Given a handling failure, when the server rejects the action, then the notice stays visible and the manager can retry.
- [ ] Given both feeds are empty, when they finish loading, then Avisos shows an empty state.
- [ ] Given a successful load, when connectivity is lost and refresh is attempted, then Avisos keeps the last data and shows when it was fetched.
- [ ] Given recovered connectivity, when the manager refreshes, then Avisos updates the lists and count.

## Technical constraints

Use Midnight Radiance 2 mobile, the existing authenticated HTTP client, and simulated HTTP responses in automated tests. Verify on Android and web.

## Context and references

- Task #43, F17 (US-017), RN-08, RN-11, RN-12, RN-13.
- Task #27, mobile PR #8, for the workspace and tab.
- Task #39, backend PR #33, for contract notices.
- Backend OpenSpec change `f17-manager-alerts` for finance alerts.

## Pending decisions

None.
