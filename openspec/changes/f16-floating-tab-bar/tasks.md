## 1. SDD

- [x] 1.1 Fill in `docs/tasks/f16-floating-tab-bar/task.md`
- [x] 1.2 Write the proposal, the `manager-home` delta spec and these tasks
- [x] 1.3 Run `openspec validate f16-floating-tab-bar --strict`
- [x] 1.4 Obtain explicit approval of the SDD and the Red plan

## 2. Red

- [x] 2.1 Developer writes the Jest tests through the route tree: floating pill bar, selected tab pill, content bottom space
- [x] 2.2 Run the tests and confirm they fail for the expected reasons
- [x] 2.3 Obtain explicit Green approval

## 3. Green

- [x] 3.1 Tab bar style, selected tab pill, content bottom space; DESIGN.md
- [x] 3.2 Run the tests until they pass; obtain explicit Refactor approval

## 4. Refactor

- [x] 4.1 Improve without changing behavior; rerun the tests

## 5. Consolidation

- [x] 5.1 Check in Expo Go on a phone and on the web at 390 px
- [x] 5.2 Run the gates with `citi-verify-scope`
- [x] 5.3 Run `citi-close-change` and `citi-review-change`
- [ ] 5.4 Run `citi-prepare-pr`; open the PR against `develop` only with explicit confirmation
