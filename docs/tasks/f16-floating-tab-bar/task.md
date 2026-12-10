---
title: Floating tab bar for the manager app
date: 2026-12-10
owners: [thiagoac07]
tags: [f16, us-016, manager-home, design-system]
related_specs:
  - openspec/specs/manager-home/spec.md
related_adrs: [ADR-0001, Web ADR-0003]
---

# Floating tab bar for the manager app

Requested by the manager (Matheus Lins) on 2026-12-10, from a reference image
of a floating pill tab bar.

## Objective

The signed-in tab bar is a full-width strip glued to the bottom. The manager
asked for a floating pill bar: rounded, detached from the edges, with the
active tab on its own pill. The app keeps its four tabs and its dark
Midnight Radiance 2 look.

## Scope

### Included

- The tab bar floats as a pill: fully rounded corners, a margin from the sides
  and from the bottom safe area, the `glass-strong` surface with a hairline
  border and the floating shadow of DESIGN.md.
- The active tab shows a `primary-tint` pill behind its icon and label; icon
  above label.
- Screen content keeps clear of the bar, so the last item stays visible and
  tappable.
- DESIGN.md: the tab bar section and the elevation table follow the new bar.

### Out of scope / Non-goals

- A notification dot or a count on Avisos.
- New tabs, renamed tabs, or other screens' layout.
- The light, white bar of the reference image (the app stays dark).

## Rules and contract

| Item       | Definition                                   |
| ---------- | -------------------------------------------- |
| Fields     | Not applicable: no data change.              |
| Uniqueness | Not applicable.                              |
| Listing    | Tabs unchanged: Início, Risco, Avisos, Sair. |
| Update     | Not applicable.                              |
| Deletion   | Not applicable.                              |
| Errors     | Not applicable.                              |

## Acceptance criteria

- [ ] Given a signed-in manager, when the tabs show, then the bar is a rounded
      pill that does not touch the screen sides or bottom.
- [ ] Given the selected tab, then it shows a pill background in
      `primary-tint`; the other tabs have none.
- [ ] Given a screen whose content reaches the bottom, then its last item stays
      above the bar.
- [ ] The four tabs, their roles (button on iOS, tab on Android and web), the
      selected state, 48 px targets and the dark surface keep working.

## Technical constraints

- Design tokens only (`src/styles/tokens`); no new dependency.
- Jest tests through the real route tree; check in Expo Go and on the web at
  390 px.

## Context and references

- DESIGN.md (Midnight Radiance 2): tab bar and elevation levels.
- manager-home MH-03, MH-04, MH-09.

## Pending decisions

None. Decided by the task owner on 2026-12-10: the dark Midnight Radiance 2
version of the reference (glass pill, yellow active tab), and no notification
dot.
