# Change Documentation

This directory holds the living documentation for each shipped feature or
change in this project.

Each file describes the current state of a change — not a changelog of what
happened over time, but a snapshot of what exists and how it works, kept up
to date as the change evolves.

## How to create a new change doc

1. Copy `docs/templates/change.md` into this directory.
2. Rename it to match the OpenSpec `change-id` for this change (same
   identifier used in `openspec/changes/`).
3. Fill in the front matter and all required sections (`Objective`,
   `Change made`, `Resulting behavior`, `Impact`, `Validations executed`,
   `Related artifacts`). `Usage` and `Implementation notes` are optional.
4. The doc is created or updated within the same branch/PR as the change
   itself, finalized during Consolidation — after tests pass and
   `openspec validate --strict` succeeds — not written after the fact in a
   separate PR.
5. If this change also produced an architectural decision that meets the ADR
   trigger criteria (see `docs/adr/README.md`), open a corresponding
   `docs/adr/NNNN-*.md` and reference it via `related_adrs` in this doc's
   front matter. Most changes won't need one — that's expected, not a gap.
6. Open a Pull Request for team review.
7. After merge, update the table below.

## Index

| Change ID                                                                   | Title                                                                         | Status      | Related ADRs |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------- | ------------ |
| [manager-home-alerts-card-risk-date](manager-home-alerts-card-risk-date.md) | Home alerts card and churn calculation date                                   | in-progress | —            |
| [f17-manager-alerts](f17-manager-alerts.md)                                 | F17 manager alerts                                                            | in-progress | —            |
| [f16-floating-tab-bar](f16-floating-tab-bar.md)                             | Floating tab bar for the manager app                                          | in-progress | —            |
| [f16-manager-indicators](f16-manager-indicators.md)                         | F16 weekly indicators, at-risk list, offline numbers, and Midnight Radiance 2 | in-progress | ADR-0002     |
| [midnight-radiance-2-tokens](midnight-radiance-2-tokens.md)                 | Offer the Midnight Radiance 2 roles in the token source                       | in-progress | —            |
| [f16-manager-access](f16-manager-access.md)                                 | F16 manager sign-in, session guard, and home tabs                             | shipped     | —            |

<!--
Add one row per change doc.
Possible status values: in-progress · shipped · deprecated
Leave "Related ADRs" as — when the change didn't meet the ADR trigger criteria.
-->
