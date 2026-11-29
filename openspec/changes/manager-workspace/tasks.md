## 1. SDD

- [x] 1.1 Review the approved F04 task, design, ADR and specification traceability.
- [ ] 1.2 Use Node 24 and pnpm 10.24.0 from a path without spaces or accents. Coordinate the canonical token revision with the portal. Obtain dependency or font approval before introducing any artifact that requires it.
- [x] 1.3 Confirm readiness with the user and obtain explicit approval before starting RED.

## 2. RED

- [ ] 2.1 Write Jest and React Native Testing Library cases for MW-01 through MW-06 using `@test/render`. Cover fixture-driven states, preserved accessible names, safe areas and system back. Fake external native boundaries only where needed.
- [x] 2.2 Execute the narrowest tests and record assertion failures. Explain GREEN in Brazilian Portuguese and obtain explicit approval before proceeding.

RED evidence: the canonical token tests failed three assertions and the busy button lost its accessible name. The first manager workspace run stopped 12 cases at the missing-component prerequisite. Native safe-area behavior still needs device verification.

## 3. GREEN

- [x] 3.1 Implement canonical tokens, NativeWind and native presentation adapters, the reusable catalog and fixture-backed manager layout.
- [x] 3.2 Execute the narrow tests and record passes. Explain REFACTOR in Brazilian Portuguese and obtain explicit approval before proceeding.

GREEN evidence: the user approved REFACTOR after the GREEN handoff. The results and logs are retained in the workspace evidence folder.

## 4. REFACTOR

- [x] 4.1 Improve structure while preserving behavior and rerun the relevant tests.

REFACTOR evidence: The workspace delegates state presentation to a typed internal component. Jest passed on retry and with coverage, and all tooling cases passed.

Final REFACTOR evidence: Expo formatting, typecheck, lint, Jest, tooling, coverage, strict OpenSpec and Android/iOS/web exports passed. Expo Web was inspected at 390 px and 844 px with axe and navigation checks. Expo Doctor remains 20/21 with six SDK patch mismatches already present in the base. Native safe area, physical keyboard interactions, system back and screen reader evidence remain open. Logs and review artifacts are under `Intruções/F04-evidencias/refactor-final/` in the shared workspace.

Variant follow-up REFACTOR: the user explicitly approved GREEN and authorized this phase on 2026-11-29. Review of the approved behavior and implementation found no structure change needed within scope. The focused rerun passed all six variant regressions. See the consolidation evidence directory, including `validacao-final/`. Remote CI, client feedback and archive remain open.

## 5. Consolidation

- [x] 5.1 Record local format, verify, coverage, Android/iOS/web exports and Expo Web inspection at two widths. Record the Expo Doctor baseline result.
- [ ] 5.1.1 Complete Android and iOS device checks for safe areas, text scaling, keyboard, system back and assistive technology.
- [x] 5.2 Validate this change with strict OpenSpec and prepare the change summary from the repository template. Link evidence, ADR and known limitations.
- [x] 5.3 Review the change and prepare the repository PR text for develop with evidence, risks and rollback.
- [ ] 5.3.1 Obtain one approval and green remote CI.
- [ ] 5.4 Coordinate evidence and token revision with the portal PR. Verify the merged token revision and pass native build or JavaScript-only impact to the release owner.
- [ ] 5.5 Sync the accepted delta and update the change index as applicable. Archive only after validation and explicit confirmation immediately before moving the change.

The local verification and PR text are recorded in the consolidation package. Acceptance items covering uncaptured references or device checks, PR approval, remote CI, the canonical commit pin and post-merge steps remain open where applicable.

The requester approved the visual proposal and reported forwarding it for validation on 2026-11-29. Feedback is pending. The original team-edition offline HTML informed the visual presentation.
