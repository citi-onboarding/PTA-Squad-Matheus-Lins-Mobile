## Purpose

This capability defines the observable F04 visual behavior for the manager app workspace across supported Expo platforms.

## ADDED Requirements

### Requirement: MW-01 Midnight Radiance presentation

The workspace SHALL use the approved semantic visual roles and maintain readable text and controls without using color alone to communicate state (F04, PRD §§8 and 10).

#### Scenario: Approved accent and semantic states

- **WHEN** the workspace and its action and status variants render
- **THEN** the palette, hierarchy and typography follow Midnight Radiance and every meaningful status has a readable label or accessible equivalent

### Requirement: MW-02 Controls and feedback

The workspace SHALL expose clear field labels, validation, action state, selected content and feedback. An in-progress action SHALL retain its accessible name and prevent duplicate activation (F04, PRD §8).

#### Scenario: Action and labelled field

- **WHEN** an action enters loading or a labelled field reports invalid input
- **THEN** the action retains its name and cannot repeat while busy, and the field keeps its label and associated error

#### Scenario: Tabs and feedback

- **WHEN** the user changes the selected view or receives transient feedback
- **THEN** selection is programmatically perceivable and status feedback is announced where appropriate. Critical errors remain available outside transient feedback

### Requirement: MW-03 Distinct workspace states

The workspace SHALL distinguish loading, empty data, error, offline and access denial with readable messaging. A recovery action SHALL appear only when supplied. Access denial SHALL omit protected content (F04, PRD §§8 and 10).

#### Scenario: Pending, empty and failure

- **WHEN** the same view is shown with pending, empty and failed data in turn
- **THEN** each state describes its condition and recovery is offered only for a supplied action

#### Scenario: Offline and access denied

- **WHEN** the workspace is supplied with offline or access-denied state
- **THEN** each state is explicitly labelled and denied content and actions are absent

### Requirement: MW-04 Responsive operational information

The workspace SHALL preserve the supplied values, relationships and available actions across supported widths. Financial values SHALL be presented in BRL (F04, RN-13).

#### Scenario: Responsive native list

- **WHEN** the same set of records is shown at narrow and wider app widths
- **THEN** each record is labelled and all supplied amounts and available actions remain reachable

#### Scenario: Credit and timeline evidence

- **WHEN** supplied credit, historical and status data are presented
- **THEN** amounts in cents display in BRL, the actual usage remains readable when the visual indicator is bounded, and history entries retain their supplied labels and timestamps

### Requirement: MW-05 Manager offline and access state

The manager workspace SHALL identify loss of connection and display last loaded numbers with their fetch time when available. Its denied presentation SHALL explain the manager restriction (US-016, RN-08).

#### Scenario: Offline with prior numbers

- **WHEN** connectivity is unavailable and a prior snapshot was supplied
- **THEN** the no-connection message, last loaded values and their fetch time are visible

#### Scenario: Offline and no prior numbers

- **WHEN** connectivity is unavailable and no prior snapshot was supplied
- **THEN** the no-connection message is visible and no numeric values or timestamps are fabricated

#### Scenario: Management access denied

- **WHEN** the supplied access state denies the role
- **THEN** the view explains manager-only access and contains no protected content

### Requirement: MW-06 Native interaction and safe layout

The manager workspace SHALL expose accessible names, roles and relevant states and respect the available viewport, safe areas and system preferences (F04, US-016).

#### Scenario: Native layout and touch input

- **WHEN** the Android or iOS manager workspace is used with enlarged text or a visible keyboard
- **THEN** safe areas and important controls remain usable and the primary action does not cover required content

#### Scenario: Dialog dismiss and announcements

- **WHEN** the user dismisses a native dialog, including Android system back where appropriate, or receives status feedback
- **THEN** dismissal is predictable and assistive feedback identifies the control and state

#### Scenario: Responsive app web preview

- **WHEN** the Expo web preview is used with keyboard or reduced motion
- **THEN** app controls remain reachable and feedback remains meaningful without decorative transitions
