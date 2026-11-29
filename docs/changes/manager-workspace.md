---
change_id: manager-workspace
date: 2026-11-28
status: in-progress
owners: []
tags: [f04, midnight-radiance]
related_adrs: [ADR-0001]
openspec_change: openspec/changes/manager-workspace/
---

# Manager workspace and canonical design tokens

## Objective

Establish the reusable native visual system and illustrate the manager workspace.

## Change made

The app defines the canonical Midnight Radiance tokens and presents synthetic management, offline and access states. Interactive cards, error toasts, field variants, banners and badge tones extend the reusable components.

## Resulting behavior

The fixture-driven presentation exposes the supplied information and relevant actions at supported widths. Pending, unavailable or restricted data receives explicit feedback where the change contract specifies it.

## Impact

The change affects the mobile presentation layer. API, authentication and business rules are outside the visual proposal. Use the paired token revision when rolling the foundations forward or back.

## Validations executed

`pnpm verify` passed with 55 Jest and 21 tooling tests, lint, typecheck, strict OpenSpec and skill checks. The focused REFACTOR rerun passed all six mobile variant regressions. `pnpm format:check` and `pnpm test:coverage --runInBand` passed on Node 24.22.3, with 93.84% line coverage. The Expo build exported Android, iOS and web. The Expo Web inspection is recorded in the consolidation evidence. The user authorized the variant REFACTOR on 2026-11-29. The review preserved the approved implementation. Focused RED, GREEN and final gate logs are in `Intruções/F04-evidencias/consolidacao/` and its `validacao-final/` directory. Remote CI and merge remain pending.

## Related artifacts

- [OpenSpec proposal](../../openspec/changes/manager-workspace/proposal.md)
- [Design](../../openspec/changes/manager-workspace/design.md)
- [Specification](../../openspec/changes/manager-workspace/specs/manager-workspace/spec.md)
- [Tasks](../../openspec/changes/manager-workspace/tasks.md)
- [ADR 0001](../adr/0001-midnight-radiance.md)
- [Midnight Radiance](../../DESIGN.md)

- Rendered evidence: [390 px Expo Web](assets/f04/expo-web-390.png) and [844 px Expo Web](assets/f04/expo-web-844.png).

## Usage

Run `pnpm web` for the Expo preview or `pnpm android` with the Android runtime available.

## Implementation notes

Expo Doctor reports six preexisting SDK patch mismatches. Device safe areas, keyboard, font scaling, system back and assistive technology remain unverified. The original foundation includes native dependencies and needs a new native build.

The requester approved the Midnight Radiance visual proposal and reported forwarding it for validation on 2026-11-29. Feedback and confirmation of client receipt are pending.
