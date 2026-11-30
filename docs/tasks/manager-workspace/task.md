---
title: F04 Manager Workspace Visual Foundation
date: 2026-11-28
owners: []
tags: [f04, midnight-radiance]
related_specs:
  [openspec/changes/manager-workspace/specs/manager-workspace/spec.md]
related_adrs: [ADR-0001]
---

# F04 Manager Workspace Visual Foundation

## Objective

Give the manager app a consistent visual foundation for operational work.

## Scope

### Included

- Midnight Radiance semantic tokens and the reusable catalog in DESIGN.md, including desktop or native layout, interactive states, and loading, empty, error, offline and permission-denied presentations.
- Accessibility, synthetic fixtures, automated scenarios and platform-specific visual evidence.
- Manager-only layout patterns and platform-appropriate equivalents for the shared catalog.

### Out of scope / Non-goals

- API integration, data persistence, authentication, permission enforcement, financial calculations, new business workflows and a second theme.
- Additional product screens or a native customer record route. Search, refresh and order flows remain outside this delivery.

## Rules and contract

| Item                        | Definition                                                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fields                      | Semantic token roles and visual component inputs defined in DESIGN.md. Use synthetic values and localized labels.                                          |
| Uniqueness                  | Not applicable. The visual foundation creates no records.                                                                                                  |
| Listing                     | Not applicable. List fixtures illustrate presentation and use their supplied items.                                                                        |
| Update                      | Not applicable. Views present caller-controlled states.                                                                                                    |
| Deletion                    | Not applicable. No record is deleted.                                                                                                                      |
| Errors                      | Render distinct loading, empty, failure, offline and permission-denied presentations from supplied state. Availability of retry is supplied by the caller. |
| Navigation                  | Keep the existing Expo Router structure. Demonstrate the base layout using fixtures and existing or test-only composition.                                 |
| Offline and network failure | Show a no-connection message. If supplied, display last loaded manager values and their fetch time (US-016). Show a distinct generic request error.        |
| Permissions                 | No new device permission. Render a denied state from supplied access state, preserving the manager-only rule (RN-08, US-016).                              |
| Platform differences        | Native safe areas, system back, accessibility roles and text scaling. Verify Android and web, and record available iOS evidence.                           |
| Persistence                 | Not applicable. Fixtures supply the optional last-known values and timestamp.                                                                              |

## Acceptance criteria

- [ ] Given a rendered manager workspace fixture, when the user reads and operates its controls, then the approved palette and typography are present and content respects safe areas and text scaling.
- [x] Given a lost connection and a supplied prior snapshot, when displayed, then the no-connection message, last values and their fetch time are distinguishable.
- [x] Given offline with no snapshot, empty results, loading, error or permission denial, when displayed, then each state has distinct accessible feedback.
- [ ] Given touch controls and a modal, when operated with assistive technology or system back, then names and states are available, dismissal is predictable and the keyboard does not cover the active control.

## Technical constraints

- Product copy is in Brazilian Portuguese. Repository artifacts are in English.
- Use synthetic fixtures. Financial values arrive as integer cents and are displayed in BRL (RN-13). The view receives derived values and action availability.
- Follow repository architecture, SDD/TDD checkpoints and CI. Record dependency approval before any package change.

## Context and references

- Approved Midnight Radiance reference and PRD v1.1 (sections 6, 8, 10 and 13) in the team instructions folder.
- [Design system](../../../DESIGN.md), [ADR 0001](../../adr/0001-midnight-radiance.md) and [repository rules](../../../AGENTS.md).
- PRD prototype reference: [portal and manager app](https://claude.ai/artifact/6SwtbXZLmr9AvERY7dJ9du).

## Pending decisions

None. The web customer record has a separate wireframe gate. RED awaits explicit approval.
