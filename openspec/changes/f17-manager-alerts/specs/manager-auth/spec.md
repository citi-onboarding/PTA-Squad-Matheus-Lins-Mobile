## MODIFIED Requirements

### Requirement: MA-06 Starting offline keeps the session

When the stored session cannot be checked because the backend is unreachable,
the app SHALL show "Sem conexão" with "Verifique sua internet e tente
novamente." and a "Tentar novamente" action, and MUST keep the stored token.
"Tentar novamente" SHALL check the session again.

#### Scenario: Start without connection

- **WHEN** the app starts with a stored token and the backend is unreachable
- **THEN** "Sem conexão", "Verifique sua internet e tente novamente." and a
  "Tentar novamente" action are shown
- **AND** the token is kept

#### Scenario: Retry after the connection returns

- **WHEN** the user activates "Tentar novamente" and the backend now accepts
  the token for a `MANAGER`
- **THEN** the home view opens

#### Scenario: A verified manager session has cached alerts

- **WHEN** the app restarts offline with a previously verified manager session that has a saved alert snapshot
- **THEN** the connection state also offers that session's read-only alerts under `manager-alerts`.
