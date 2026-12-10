## REMOVED Requirements

### Requirement: MH-02 Indicator cards in empty state

**Reason**: The portal API now serves the weekly indicators (backend #22 and
#24), so the cards show real numbers instead of an empty state (US-016).

**Migration**: Replaced by "MH-02 Weekly indicators". "Por vendedor" and
"Avisos" keep the empty state, and no card shows a placeholder value before
numbers are loaded.

## MODIFIED Requirements

### Requirement: MH-03 Tab navigation

Signed-in content SHALL offer four tabs: Início, Risco, Avisos, and Sair.
Início SHALL be selected after sign-in. Risco SHALL show "Clientes em risco"
and the at-risk list defined by MH-05, and Avisos SHALL show "Avisos" with "Os
avisos aparecerão aqui em breve." Sair SHALL sign the manager out as defined by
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
- **THEN** "Os avisos aparecerão aqui em breve." is shown
- **AND** Avisos is reported as selected

#### Scenario: Sair signs out

- **WHEN** the signed-in manager selects Sair
- **THEN** sign-in opens

## ADDED Requirements

### Requirement: MH-02 Weekly indicators

The home view SHALL show five indicator cards, in this order: "Faturamento da
semana", "Clientes em atraso", "Clientes em risco", "Por vendedor", and
"Avisos" (US-016). The first three SHALL show the numbers read from the portal
API (RN-14):

- "Faturamento da semana": the revenue of the current week in Brazilian reais
  (RN-13, RN-17), and the comparison with the previous week as a signed amount
  and a signed percent with one decimal place, followed by "em relação à
  semana anterior". When the previous week had no revenue, the comparison
  SHALL show the signed amount and "sem percentual: a semana anterior não teve
  faturamento".
- "Clientes em atraso": the number of customers with overdue receivables.
- "Clientes em risco": the number of customers at high or medium churn risk,
  with the split "N alto · N médio".

"Por vendedor" and "Avisos" SHALL keep their title and "Os dados aparecerão
aqui em breve." While no numbers have been loaded, the first three cards MUST
NOT show a number, an amount, or a placeholder value.

#### Scenario: Numbers of the week

- **WHEN** the API reports a weekly revenue of 1234567 cents, a variation of
  123456 cents and 11.1 percent, 7 overdue customers, and 3 high and 9 medium
  risk customers
- **THEN** "R$ 12.345,67", "+R$ 1.234,56 (+11,1%) em relação à semana
  anterior", "7", "12", and "3 alto · 9 médio" are shown

#### Scenario: Revenue fell

- **WHEN** the API reports a variation of -50000 cents and -4.2 percent
- **THEN** "−R$ 500,00 (−4,2%) em relação à semana anterior" is shown

#### Scenario: No revenue in the previous week

- **WHEN** the API reports a variation of 98765 cents and no percent
- **THEN** "+R$ 987,65 em relação à semana anterior (sem percentual: a semana
  anterior não teve faturamento)" is shown

#### Scenario: Cards without data

- **WHEN** the home view opens
- **THEN** "Por vendedor" and "Avisos" show "Os dados aparecerão aqui em
  breve."

#### Scenario: Loading

- **WHEN** the numbers are being fetched for the first time and none are
  stored
- **THEN** "Buscando os números…" is shown and no card shows a currency
  amount, a count, or a percentage

#### Scenario: Large values and long text

- **WHEN** the API reports a weekly revenue of 123456789012 cents
- **THEN** "R$ 1.234.567.890,12" is shown in full

### Requirement: MH-05 At-risk customer list

Risco SHALL list the customers at high or medium churn risk as the portal API
returns them, in the API order (highest probability first). Each item SHALL
show the customer name, "Vendedor: " followed by the seller name (or the
seller code when the name is unknown), the band as "Risco alto" or "Risco
médio", and the main reason. The band MUST be stated in text, never by colour
alone. The band SHALL sit at the top right of every item at every screen width
on Android, iOS, and web; a customer name too long for the space beside it
SHALL wrap onto more lines next to the band instead of pushing the band onto
its own line.

#### Scenario: List with customers

- **WHEN** the API returns "Construtora Boa Vista" with seller "Patrícia
  Lins", band high, and reason "Sem compras há 90 dias"
- **THEN** "Construtora Boa Vista", "Vendedor: Patrícia Lins", "Risco alto",
  and "Sem compras há 90 dias" are shown

#### Scenario: Band position with a long name

- **WHEN** an item's customer name is "Serviços Elétricos Gravatá Ltda" and
  the screen is 360 points wide
- **THEN** the band stays on the first line at the top right of the item, and
  the name wraps beside it

#### Scenario: Seller without a name

- **WHEN** an item's seller has code "V02" and no name
- **THEN** "Vendedor: V02" is shown

#### Scenario: Nobody at risk

- **WHEN** the API returns no item
- **THEN** "Nenhum cliente em risco alto ou médio." is shown

#### Scenario: Loading the list

- **WHEN** the list is being fetched
- **THEN** "Buscando os clientes em risco…" is shown

#### Scenario: List offline

- **WHEN** the list cannot be fetched because there is no connection
- **THEN** "Sem conexão. A lista aparece quando a conexão voltar." and
  "Tentar novamente" are shown, and no customer is listed

#### Scenario: List fails

- **WHEN** the API answers the list with a server error
- **THEN** "Não foi possível carregar os clientes em risco." and "Tentar
  novamente" are shown

### Requirement: MH-06 Refresh from the portal

The home view and Risco SHALL fetch their data again from the portal API when
the manager pulls to refresh on Android and iOS, or uses the "Atualizar"
action, offered on every platform. While refreshing, "Buscando no servidor do
portal…" SHALL be shown. The home view SHALL be titled "Esta semana" and,
below the title, SHALL show the line "Olá, {first name} · Atualizado às
HH:mm" with the local time of the last successful fetch. While the last fetch
failed for lack of connection, the line SHALL end with " (sem conexão)".
Before any numbers have been loaded, the line SHALL be "Olá, {first name}".

#### Scenario: Refresh the home numbers

- **WHEN** the home view shows numbers and the manager uses "Atualizar"
- **THEN** the weekly revenue, the overdue customers, and the churn risks are
  requested again and the new numbers are shown

#### Scenario: Refresh the list

- **WHEN** Risco shows the list and the manager uses "Atualizar"
- **THEN** the churn risks are requested again and the new list is shown

#### Scenario: Fetch time

- **WHEN** the manager Fernanda Lima's numbers are fetched at 14:32 local
  time
- **THEN** "Olá, Fernanda · Atualizado às 14:32" is shown below the title
  "Esta semana", which screen readers read as the heading

#### Scenario: Fetch time without a connection

- **WHEN** the numbers stored at 14:32 are shown and the new fetch fails for
  lack of connection
- **THEN** "Olá, Fernanda · Atualizado às 14:32 (sem conexão)" is shown

#### Scenario: Greeting before the first numbers

- **WHEN** no numbers have been loaded yet
- **THEN** "Olá, Fernanda" is shown, with no fetch time

### Requirement: MH-07 Last numbers without a connection

After each successful fetch, the app SHALL store on the device the home
numbers and the time they were fetched, and nothing else: no customer name or
list. When a fetch fails, the home view SHALL keep showing the last numbers
with a banner. A fetch succeeds only when all three indicator requests
succeed. When the stored numbers cannot be read from the device, the app SHALL
treat them as absent and fetch the numbers as usual. When the fetched numbers
cannot be stored on the device, the fetch still succeeds: the new numbers SHALL
be shown without a banner.

- No connection: "Sem conexão. Mostrando os últimos números, buscados em
  dd/MM/yyyy HH:mm."
- Any other failure except 401: "Não foi possível atualizar agora. Mostrando os
  últimos números, buscados em dd/MM/yyyy HH:mm."
- Without stored numbers: "Sem conexão. Verifique sua internet e tente
  novamente." or "Não foi possível carregar os números agora.", with "Tentar
  novamente", and no number.

#### Scenario: Offline with stored numbers

- **WHEN** numbers were fetched on 07/12/2026 at 14:32 and the app opens
  without a connection
- **THEN** "Sem conexão. Mostrando os últimos números, buscados em 07/12/2026
  14:32." and the stored numbers are shown

#### Scenario: Server error with stored numbers

- **WHEN** numbers are shown and a refresh gets a server error
- **THEN** the same numbers stay and "Não foi possível atualizar agora.
  Mostrando os últimos números, buscados em 07/12/2026 14:32." is shown

#### Scenario: Offline without stored numbers

- **WHEN** no numbers are stored and the app opens without a connection
- **THEN** "Sem conexão. Verifique sua internet e tente novamente." and
  "Tentar novamente" are shown, and no card shows a number

#### Scenario: Server error without stored numbers

- **WHEN** no numbers are stored and the first fetch gets a server error
- **THEN** "Não foi possível carregar os números agora." and "Tentar
  novamente" are shown

#### Scenario: Retry after the connection returns

- **WHEN** the offline banner is shown and the manager uses "Tentar novamente"
  or "Atualizar" with the connection back
- **THEN** the new numbers are shown and the banner is gone

#### Scenario: One request fails

- **WHEN** the weekly revenue and the overdue customers succeed but the churn
  risks fail with a server error
- **THEN** the stored numbers are kept unchanged and the failure banner is
  shown

#### Scenario: Stored numbers cannot be read

- **WHEN** reading the stored numbers fails on the device and the portal API
  answers
- **THEN** the fetched numbers are shown and the view does not stay on
  "Buscando os números…"

#### Scenario: Numbers cannot be stored

- **WHEN** the portal API answers all three requests but storing the numbers
  fails on the device
- **THEN** the fetched numbers and their fetch time are shown and no failure
  banner is shown

#### Scenario: Only numbers are stored

- **WHEN** a fetch succeeds
- **THEN** the stored data holds the revenue, its variation, the overdue
  count, the high and medium risk counts, and the fetch time, and no customer
  name

### Requirement: MH-08 Stored numbers end with the session

The stored numbers MUST be deleted whenever the session ends: when the
manager selects Sair, and when the portal answers 401. Numbers from a fetch
that was still running when the session ended MUST NOT be stored.

#### Scenario: Sair deletes the numbers

- **WHEN** numbers are stored and the manager selects Sair
- **THEN** sign-in opens and no numbers remain stored

#### Scenario: Sair during a fetch

- **WHEN** the manager selects Sair while the home numbers are being fetched,
  and the portal answers after the session ended
- **THEN** sign-in opens and no numbers remain stored

#### Scenario: 401 deletes the numbers

- **WHEN** numbers are stored and an indicator request is answered with 401
- **THEN** sign-in opens and no numbers remain stored

#### Scenario: Next sign-in starts clean

- **WHEN** the manager signs in again after the session ended, without a
  connection to fetch numbers
- **THEN** no previous numbers are shown

### Requirement: MH-09 Midnight Radiance 2 presentation

Signed-in content SHALL follow Midnight Radiance 2 mobile (`DESIGN.md`). Entry
animations SHALL play once per screen or tab change and SHALL animate only
opacity and transform. A refresh SHALL NOT replay them for items already shown;
an item that first appears after a refresh MAY enter with the same animation. When the operating system asks for
reduced motion, every screen SHALL show the same information without
animation. Text SHALL scale with the system font size and MUST NOT be clipped
at the largest size. Amounts and counts SHALL use tabular figures. TalkBack and
VoiceOver SHALL read the fetch time, the offline banner, each band, and the
selected tab.

Behind the tab bar and every signed-in view the background SHALL be the dark
canvas `#15072B` on Android, iOS, and web, never a light colour. Every
tappable card and every secondary action SHALL be bounded by the control
border `#9276C5`, not only by the decorative hairline, and a tappable card
SHALL shrink to 0.98 of its size while pressed (none with reduced motion). The
weekly revenue card SHALL be the only highlighted card: glass fill, a border
in yellow at 30 %, and its amount in yellow `#FFD800`. On Android, the
pull-to-refresh indicator SHALL be drawn on the dark surface `#291256`.

#### Scenario: Reduced motion

- **WHEN** reduced motion is on and the home view or Risco opens
- **THEN** the same texts and numbers are shown as with motion on

#### Scenario: Largest font size

- **WHEN** the system font size is the largest
- **THEN** every number, title, and banner is shown in full, wrapping instead
  of being clipped

#### Scenario: Banner announced

- **WHEN** the offline banner is shown
- **THEN** it is exposed to screen readers as an alert with its full text

#### Scenario: Dark behind the tab bar

- **WHEN** a signed-in view opens on any platform
- **THEN** the navigation background under the tab bar and the views is
  `#15072B`

#### Scenario: Tappable boundaries

- **WHEN** the home view shows the at-risk card and the "Atualizar" action
- **THEN** both are bounded by `#9276C5`, and the card shrinks to 0.98 while
  pressed

#### Scenario: Highlighted revenue

- **WHEN** the weekly revenue is shown
- **THEN** its card has the yellow 30 % border on the glass fill and the
  amount is drawn in `#FFD800`

#### Scenario: Refresh indicator on Android

- **WHEN** the manager pulls to refresh on Android
- **THEN** the indicator is yellow on `#291256`
