## MODIFIED Requirements

### Requirement: MH-03 Tab navigation

Signed-in content SHALL offer four tabs: Início, Risco, Avisos, and Sair.
Início SHALL be selected after sign-in. Risco SHALL show "Clientes em risco"
and the at-risk list defined by MH-05, and Avisos SHALL show the manager-alerts capability. Sair SHALL sign the manager out as defined by
the `manager-auth` capability. Each tab SHALL expose an accessible name and its
selected state, with the tab role on Android and web and the button role on
iOS, where the platform tab role is unreliable. The "Clientes em risco" card
on the home view SHALL expose the button role with "Clientes em risco" as its
accessible name, whatever numbers it shows, and SHALL open Risco.

#### Scenario: Início after sign-in

- **WHEN** the manager signs in
- **THEN** the Início tab is selected and the home view is shown

#### Scenario: Open Risco

- **WHEN** the signed-in manager selects Risco
- **THEN** "Clientes em risco" is shown
- **AND** Risco is reported as selected

#### Scenario: At-risk card opens Risco

- **WHEN** the manager taps the "Clientes em risco" card on the home view
- **THEN** Risco opens and is reported as selected

#### Scenario: At-risk card name for screen readers

- **WHEN** the home view shows 12 customers at risk, 3 high and 9 medium
- **THEN** the "Clientes em risco" card is exposed as a button named
  "Clientes em risco", without the numbers in its name

#### Scenario: Open Avisos

- **WHEN** the signed-in manager selects Avisos
- **THEN** the manager alerts are shown
- **AND** Avisos is reported as selected

#### Scenario: Sair signs out

- **WHEN** the signed-in manager selects Sair
- **THEN** sign-in opens

## ADDED Requirements

### Requirement: Tab headers keep a single bottom divider

The heading area of each signed-in tab SHALL be separated from its content by a single hairline divider below it, in the `hairline` color, and SHALL have no border on its top, left, or right side, on Android and web.

#### Scenario: Header divider on Início, Risco, and Avisos

- **WHEN** a signed-in tab shows its heading area
- **THEN** a divider is drawn only below the heading area, and no border frames it on the other three sides.
