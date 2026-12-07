---
title: ADR-0002
status: proposed
date: 2026-12-07
owners: []
tags: [f16, us-016, design-system, fonts, dependency]
supersedes: null
superseded_by: null
---

# 0002: Load Bricolage Grotesque in the manager app through Expo Google Fonts

## Context

Midnight Radiance 2 (web ADR 0003, approved 2026-12-05) sets screen and card
titles in Bricolage Grotesque 700 and 800, and values in Inter 800 with
tabular figures. The manager app loads only Inter 400 to 600 and Manrope.
`DESIGN.md` (Typography) requires the new fonts to enter through the adoption
task (#27, change `f16-manager-indicators`), with the dependency approved and
recorded in an ADR. The task allows a new library only when Expo lacks what is
needed, and every dependency is pinned exactly and installed with
`pnpm exec expo install`.

A font is cross-cutting: every screen's titles depend on it, it ships inside
the app binary, and removing it later means restyling every screen.

## Decision

Add `@expo-google-fonts/bricolage-grotesque` at an exact version through
`pnpm exec expo install`, and load `BricolageGrotesque_700Bold` and
`BricolageGrotesque_800ExtraBold` together with `Inter_700Bold` and
`Inter_800ExtraBold` (from the Inter package already installed) in the
existing `useFonts` call of `AppProviders`. Tailwind exposes them as
`display`, `display-bold`, `numeric`, and `bold`. Manrope stays loaded as the
fallback until no screen uses it.

Rules for later changes:

- New font families follow this path: an `@expo-google-fonts` package loaded
  by `expo-font`, pinned exactly, and an ADR.
- Components use the Tailwind families, never a literal font name (R6).
- The splash screen stays up until the fonts load or fail, as it does today.

## Consequences

### Positive

- The app matches the approved web titles without a hand-copied font file.
- It reuses the mechanism the app already uses for Inter and Manrope
  (`expo-font`), so no config plugin or native module is added.
- The licence is OFL 1.1 for the font files and MIT for the package code,
  both compatible with a closed internal app.

### Negative

- The binary grows by the two font files (about 100 KB each).
- The bundled assets change, so the release needs a new native build; Expo Go
  picks the fonts up at run time.
- One more dependency to keep inside the Expo SDK matrix on upgrades.

## Alternatives considered

### Copy the font files into `assets/fonts`

Works without a package, but the files and their licence text must be tracked
by hand and updated without a version number. Rejected for no real gain over
the package Expo maintains.

### Keep Manrope for titles

Needs no dependency, but departs from the approved v2 design on every screen.
Rejected; `DESIGN.md` lists Bricolage as a value that carries over from the
web.

### System fonts

No size cost, but the titles would differ between Android, iOS, and web.
Rejected for the same reason.

## References

- `DESIGN.md` § Typography and § Platform baseline.
- Web ADR 0003 (Midnight Radiance 2).
- OpenSpec change `openspec/changes/f16-manager-indicators/` (design D5).
- Task `docs/tasks/f16-manager-indicators/task.md`.
