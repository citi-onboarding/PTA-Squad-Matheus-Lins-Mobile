# manager-home Specification

## Purpose

Gives the signed-in DistriLux manager a home view with the structure of the
weekly indicators and the navigation between Início, Risco, Avisos, and Sair,
ready to receive real data in Sprint 3 (US-016).

## Requirements

### Requirement: MH-01 Home greets the manager

The home view SHALL greet the manager with "Olá, " followed by the first word
of her name, and SHALL show the period heading "Esta semana".

#### Scenario: Greeting with first name

- **WHEN** the manager named "Fernanda Cavalcanti" opens the home view
- **THEN** "Olá, Fernanda" and "Esta semana" are shown

#### Scenario: Single-word name

- **WHEN** the manager's name is "Fernanda"
- **THEN** "Olá, Fernanda" is shown

### Requirement: MH-02 Indicator cards in empty state

The home view SHALL show five indicator cards, in this order: "Faturamento da
semana", "Clientes em atraso", "Clientes em risco", "Por vendedor", and
"Avisos". Until indicator data exists, each card SHALL show its title and "Os
dados aparecerão aqui em breve." and MUST NOT show a number, an amount, or a
placeholder value.

#### Scenario: Five empty cards

- **WHEN** the home view opens
- **THEN** the five card titles are shown in order
- **AND** each card shows "Os dados aparecerão aqui em breve."

#### Scenario: No fabricated values

- **WHEN** the home view opens
- **THEN** no card shows a currency amount, a count, or a percentage

### Requirement: MH-03 Tab navigation

Signed-in content SHALL offer four tabs: Início, Risco, Avisos, and Sair.
Início SHALL be selected after sign-in. Risco SHALL show "Clientes em risco"
with "Os clientes em risco aparecerão aqui em breve.", and Avisos SHALL show
"Avisos" with "Os avisos aparecerão aqui em breve." Sair SHALL sign the manager
out as defined by the `manager-auth` capability. Each tab SHALL expose an
accessible name and its selected state, with the tab role on Android and web
and the button role on iOS, where the platform tab role is unreliable.

#### Scenario: Início after sign-in

- **WHEN** the manager signs in
- **THEN** the Início tab is selected and the home view is shown

#### Scenario: Open Risco

- **WHEN** the signed-in manager selects Risco
- **THEN** "Os clientes em risco aparecerão aqui em breve." is shown
- **AND** Risco is reported as selected

#### Scenario: Open Avisos

- **WHEN** the signed-in manager selects Avisos
- **THEN** "Os avisos aparecerão aqui em breve." is shown
- **AND** Avisos is reported as selected

#### Scenario: Sair signs out

- **WHEN** the signed-in manager selects Sair
- **THEN** sign-in opens

### Requirement: MH-04 Signed-in content requires a manager session

Signed-in content MUST NOT be shown without a manager session. The home view
and the tabs SHALL respect the device safe areas on Android and iOS.

#### Scenario: No session

- **WHEN** the app has no manager session
- **THEN** the home view and the tabs are not shown and sign-in opens
