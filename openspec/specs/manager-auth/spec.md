# manager-auth Specification

## Purpose

Lets the DistriLux manager enter the manager app with her portal email and
password, keeps her session on the device until it ends, and refuses every
other role (US-016, US-001, RN-08, RN-14).

## Requirements

### Requirement: MA-01 Manager signs in with portal credentials

The app SHALL send the email, trimmed, and the password to the backend sign-in
endpoint and SHALL let the user in only when the returned role is `MANAGER`.
It SHALL talk only to the backend API configured for the app and never to the
ERP or the AI model (RN-14).

#### Scenario: Manager signs in

- **WHEN** a user whose role is `MANAGER` submits her correct email and
  password
- **THEN** the app stores the session token on the device
- **AND** the home view opens

#### Scenario: Email with surrounding spaces

- **WHEN** the manager submits `" fernanda@distrilux.test "` and her correct
  password
- **THEN** the backend receives the email `"fernanda@distrilux.test"`

### Requirement: MA-02 Sign-in form validation and progress

The app MUST NOT send a sign-in request while the email or password is empty or
the email is not a valid address. It SHALL show "Informe o e-mail." for an
empty email, "Informe um e-mail válido." for an invalid email, and "Informe a
senha." for an empty password, next to the corresponding labelled field. While a
sign-in request is in progress, the submit action SHALL keep its accessible
name, report that it is busy, and ignore further activation.

#### Scenario: Empty fields

- **WHEN** the user submits with an empty email and an empty password
- **THEN** no request is sent
- **AND** "Informe o e-mail." and "Informe a senha." are shown

#### Scenario: Invalid email

- **WHEN** the user submits `"fernanda"` as the email and any password
- **THEN** no request is sent
- **AND** "Informe um e-mail válido." is shown

#### Scenario: Request in progress

- **WHEN** the user submits valid fields and the backend has not answered yet
- **THEN** the submit action is reported as busy and keeps its accessible name
- **AND** activating it again sends no second request

### Requirement: MA-03 Sign-in failures show fixed messages

The app SHALL show exactly one message per failed sign-in, keep the typed
email, clear the password, and store no token:

- 401: "E-mail ou senha incorretos".
- No connection or timeout: "Sem conexão. Verifique sua internet e tente
  novamente."
- 429: the `detail` returned by the backend.
- 429 without `detail`, 5xx, or any other unexpected response: "Não foi
  possível entrar agora. Tente novamente em instantes."

The message SHALL be announced to assistive technology.

#### Scenario: Wrong credentials

- **WHEN** the backend answers the sign-in with 401
- **THEN** "E-mail ou senha incorretos" is shown
- **AND** the typed email is kept and no token is stored

#### Scenario: No connection

- **WHEN** the sign-in request cannot reach the backend
- **THEN** "Sem conexão. Verifique sua internet e tente novamente." is shown

#### Scenario: Too many attempts

- **WHEN** the backend answers 429 with `detail` "Muitas tentativas de login.
  Tente novamente em um minuto."
- **THEN** "Muitas tentativas de login. Tente novamente em um minuto." is shown

#### Scenario: Server error

- **WHEN** the backend answers the sign-in with 500
- **THEN** "Não foi possível entrar agora. Tente novamente em instantes." is
  shown

#### Scenario: Rate limit without detail

- **WHEN** the backend answers 429 without a `detail`
- **THEN** "Não foi possível entrar agora. Tente novamente em instantes." is
  shown

### Requirement: MA-04 Only managers enter

The app MUST refuse every role other than `MANAGER` (RN-08, US-016). On
refusal it SHALL end the session on the backend, MUST NOT store the token, and
SHALL show "O acesso ao app é só para a gerência" even when ending the session
fails.

#### Scenario: Seller is refused

- **WHEN** a user whose role is `SELLER` submits correct credentials
- **THEN** "O acesso ao app é só para a gerência" is shown
- **AND** the backend receives a sign-out request with that user's token
- **AND** no token is stored and the home view does not open

#### Scenario: Finance and admin are refused

- **WHEN** a user whose role is `FINANCE` or `ADMIN` submits correct
  credentials
- **THEN** "O acesso ao app é só para a gerência" is shown and no token is
  stored

#### Scenario: Refusal when ending the session fails

- **WHEN** a seller signs in and the sign-out request fails
- **THEN** "O acesso ao app é só para a gerência" is still shown and no token
  is stored

### Requirement: MA-05 Stored session is restored on start

On start, the app SHALL check a stored token with the backend before showing
protected content, and SHALL show a labelled loading state while it checks.
With a valid manager session it SHALL open the home view; without a stored
token it SHALL open sign-in. When the backend rejects the token with 401, or
returns a role other than `MANAGER`, the app SHALL delete the token and open
sign-in.

#### Scenario: No stored token

- **WHEN** the app starts without a stored token
- **THEN** sign-in opens and no request is sent

#### Scenario: Valid manager session

- **WHEN** the app starts with a stored token that the backend accepts for a
  `MANAGER`
- **THEN** the home view opens without asking for credentials

#### Scenario: Expired session

- **WHEN** the app starts with a stored token that the backend rejects with
  401
- **THEN** the token is deleted and sign-in opens

#### Scenario: Checking the session

- **WHEN** the app starts with a stored token and the backend has not answered
  yet
- **THEN** a labelled loading state is shown and no protected content appears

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

### Requirement: MA-07 Authenticated requests carry the session and end on 401

Every request the app makes after sign-in SHALL carry the session token as a
Bearer credential. When any authenticated request is answered with 401, the
app SHALL delete the token and open sign-in (backend ADR 0005).

#### Scenario: Bearer credential

- **WHEN** the signed-in manager's session is checked with the backend
- **THEN** the request carries `Authorization: Bearer <token>`

#### Scenario: Session ends during use

- **WHEN** an authenticated request is answered with 401 while the manager is
  signed in
- **THEN** the token is deleted and sign-in opens

### Requirement: MA-08 Manager signs out

Signing out SHALL delete the stored token, open sign-in, and ask the backend to
end the session. It MUST complete even when the backend cannot be reached.
After signing out, going back MUST NOT reopen protected content.

#### Scenario: Sign out

- **WHEN** the signed-in manager chooses Sair
- **THEN** the token is deleted and sign-in opens
- **AND** the backend receives a sign-out request with that token

#### Scenario: Sign out without connection

- **WHEN** the signed-in manager chooses Sair and the backend is unreachable
- **THEN** the token is deleted and sign-in opens

#### Scenario: Back after sign-out

- **WHEN** the manager has signed out and uses system back
- **THEN** protected content does not reopen

### Requirement: MA-09 Token storage per platform

The app MUST keep the session token only in the platform's secure storage on
Android and iOS and only in the browser's per-tab session storage on web. It
MUST NOT keep the token in persistent browser storage, in plain device storage,
or in logs. On web, the session SHALL last while the tab stays open.

#### Scenario: Native storage

- **WHEN** the manager signs in on Android or iOS
- **THEN** the token is written to secure storage and nowhere else

#### Scenario: Web storage

- **WHEN** the manager signs in on web
- **THEN** the token is written to session storage and not to local storage

### Requirement: MA-10 Accessible sign-in

The email and password fields SHALL have visible labels and accessible names,
the password SHALL be masked, and the submit action SHALL expose a button role
and an accessible name. Content SHALL respect the device safe areas.

#### Scenario: Labelled form

- **WHEN** sign-in is shown
- **THEN** the email field, the masked password field, and the "Entrar" button
  are reachable by their accessible names
