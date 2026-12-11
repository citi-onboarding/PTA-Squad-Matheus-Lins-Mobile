## Purpose

Let the commercial manager see and act on contract notices and track overdue finance decisions across portfolios (F17, US-017).

## ADDED Requirements

### Requirement: Show manager alerts

The manager SHALL see Contratos and Pedidos with a combined count in Avisos (RN-08). Contract notices SHALL show the customer, deadline, and notice status (RN-11). Finance alerts SHALL show the customer, seller, total in Brazilian reais (RN-13), and reported business-day wait (RN-12).

#### Scenario: Both lists contain alerts

- **WHEN** the manager opens Avisos and both lists return items
- **THEN** the two sections show their respective alert details and the accessible tab label includes their combined count.

#### Scenario: The count is visible before Avisos is opened

- **WHEN** the manager signs in, stays on Início, and both lists return items
- **THEN** the accessible Avisos tab label includes their combined count without the manager opening Avisos.

#### Scenario: The lists are loading or empty

- **WHEN** the first request is still pending
- **THEN** a loading message is displayed.
- **WHEN** both lists finish successfully with zero items
- **THEN** "Nenhum aviso agora" is displayed.

### Requirement: Handle contract notices

The manager SHALL be able to mark a notice as handled. Counts and entries SHALL reflect confirmed handling (RN-11).

#### Scenario: Handling succeeds

- **WHEN** the manager marks a contract notice as handled and the server confirms it
- **THEN** the contract disappears and the combined count decreases.

#### Scenario: Handling fails

- **WHEN** the server rejects the handling request
- **THEN** the notice remains visible and the manager can retry.

### Requirement: Refresh manager alerts

The manager SHALL be able to refresh on Android and iOS by pulling down, and on web through an accessible refresh action.

#### Scenario: Refresh succeeds

- **WHEN** the manager refreshes and the lists are retrieved successfully
- **THEN** the alert details and count reflect the latest response.

#### Scenario: Refresh loses connectivity after a successful load

- **WHEN** connectivity prevents refreshing after a successful load
- **THEN** the manager sees the last successful data, its fetch time, and a connection message, and notice handling is disabled.

#### Scenario: Initial retrieval fails

- **WHEN** the first retrieval fails and there is no prior data
- **THEN** a failure message and a retry action are available.

### Requirement: Keep cached alerts isolated to the active manager session

The latest successful snapshot SHALL be available after an offline restart if the device still has the same previously verified manager session. A cold offline view SHALL show the two alert sections and the latest update time with all notice handling disabled. A signed-out, rejected, or different session MUST NOT see another session's data.

#### Scenario: Restart offline

- **WHEN** the app restarts offline with the same stored session after a successful load
- **THEN** the last alerts and their fetch time are visible, and notice handling is disabled.

#### Scenario: Another manager signs in

- **WHEN** the previous manager signs out and the next manager cannot load their alerts
- **THEN** the previous manager's alert entries and count are unavailable.
