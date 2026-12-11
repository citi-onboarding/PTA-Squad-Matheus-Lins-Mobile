## MODIFIED Requirements

### Requirement: MH-02 Weekly indicators

The home view SHALL show four indicator cards, in this order: "Faturamento da
semana", "Clientes em atraso", "Clientes em risco", and "Avisos" (US-016,
US-017). It MUST NOT show a "Por vendedor" card. The first three SHALL show the
numbers read from the portal API (RN-14):

- "Faturamento da semana": the revenue of the current week in Brazilian reais
  (RN-13, RN-17), and the comparison with the previous week as a signed amount
  and a signed percent with one decimal place, followed by "em relação à
  semana anterior". When the previous week had no revenue, the comparison
  SHALL show the signed amount and "sem percentual: a semana anterior não teve
  faturamento".
- "Clientes em atraso": the number of customers with overdue receivables.
- "Clientes em risco": the number of customers at high or medium churn risk,
  with the split "N alto · N médio".

"Avisos" SHALL show the same pending alerts the manager-alerts capability
shows, including the alerts stored on the device when there is no connection:
the number of contract notices plus orders awaiting finance, and the split
"N contratos · N pedidos", with "contrato" and "pedido" in the singular for a
count of one. When it changes (alerts fetched again, or a contract notice
marked as handled), the card SHALL show the new numbers. While no alerts have
been loaded and none are stored, the card SHALL show its title only.

While no numbers have been loaded, the first three cards MUST NOT show a
number, an amount, or a placeholder value. No card SHALL show "Os dados
aparecerão aqui em breve.".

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

#### Scenario: Four cards without Por vendedor

- **WHEN** the home view opens
- **THEN** the cards "Faturamento da semana", "Clientes em atraso", "Clientes
  em risco", and "Avisos" are shown in this order
- **AND** no "Por vendedor" card and no "Os dados aparecerão aqui em breve."
  are shown

#### Scenario: Alerts on the home view

- **WHEN** the portal reports 2 contract notices and 1 order awaiting finance
- **THEN** the "Avisos" card shows "3" and "2 contratos · 1 pedido"

#### Scenario: One contract notice and no order

- **WHEN** the portal reports 1 contract notice and no order awaiting finance
- **THEN** the "Avisos" card shows "1" and "1 contrato · 0 pedidos"

#### Scenario: No pending alert

- **WHEN** the portal reports no contract notice and no order awaiting finance
- **THEN** the "Avisos" card shows "0" and "0 contratos · 0 pedidos"

#### Scenario: Alerts not loaded yet

- **WHEN** the alerts are being fetched for the first time and none are
  stored
- **THEN** the "Avisos" card shows its title and no number

#### Scenario: Alerts fail without stored alerts

- **WHEN** the alerts cannot be fetched because of a server error and none are
  stored
- **THEN** the "Avisos" card shows its title and no number

#### Scenario: Alerts offline with stored alerts

- **WHEN** there is no connection and 1 contract notice and 2 orders awaiting
  finance are stored on the device for the signed-in manager
- **THEN** the "Avisos" card shows "3" and "1 contrato · 2 pedidos"

#### Scenario: Handled notice leaves the home count

- **WHEN** the portal reports 2 contract notices and 1 order awaiting finance
  and the manager marks one contract notice as handled
- **THEN** the "Avisos" card shows "2" and "1 contrato · 1 pedido"

#### Scenario: Loading

- **WHEN** the numbers are being fetched for the first time and none are
  stored
- **THEN** "Buscando os números…" is shown and no card shows a currency
  amount, a count, or a percentage

#### Scenario: Large values and long text

- **WHEN** the API reports a weekly revenue of 123456789012 cents
- **THEN** "R$ 1.234.567.890,12" is shown in full

### Requirement: MH-03 Tab navigation

Signed-in content SHALL offer four tabs: Início, Risco, Avisos, and Sair.
Início SHALL be selected after sign-in. Risco SHALL show "Clientes em risco"
and the at-risk list defined by MH-05, and Avisos SHALL show the manager-alerts capability. Sair SHALL sign the manager out as defined by
the `manager-auth` capability. Each tab SHALL expose an accessible name and its
selected state, with the tab role on Android and web and the button role on
iOS, where the platform tab role is unreliable. The "Clientes em risco" card
on the home view SHALL expose the button role with "Clientes em risco" as its
accessible name, whatever numbers it shows, and SHALL open Risco. The "Avisos"
card on the home view SHALL expose the button role with "Avisos" as its
accessible name, whatever numbers it shows, and SHALL open Avisos.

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

#### Scenario: Alerts card opens Avisos

- **WHEN** the manager taps the "Avisos" card on the home view
- **THEN** Avisos opens and is reported as selected

#### Scenario: Alerts card name for screen readers

- **WHEN** the home view shows 3 pending alerts, 2 contracts and 1 order
- **THEN** the "Avisos" card is exposed as a button named "Avisos", without
  the numbers in its name

#### Scenario: Open Avisos

- **WHEN** the signed-in manager selects Avisos
- **THEN** the manager alerts are shown
- **AND** Avisos is reported as selected

#### Scenario: Sair signs out

- **WHEN** the signed-in manager selects Sair
- **THEN** sign-in opens

### Requirement: MH-05 At-risk customer list

Risco SHALL list the customers at high or medium churn risk as the portal API
returns them, in the API order (highest probability first). Each item SHALL
show the customer name, "Vendedor: " followed by the seller name (or the
seller code when the name is unknown), the band as "Risco alto" or "Risco
médio", the main reason, and "Calculado em " followed by the date the risk was
calculated as dd/mm/aaaa in the device's local time (RN-20). The band MUST be
stated in text, never by colour alone. The band SHALL sit at the top right of
every item at every screen width on Android, iOS, and web; a customer name too
long for the space beside it SHALL wrap onto more lines next to the band
instead of pushing the band onto its own line.

#### Scenario: List with customers

- **WHEN** the API returns "Construtora Boa Vista" with seller "Patrícia
  Lins", band high, and reason "Sem compras há 90 dias"
- **THEN** "Construtora Boa Vista", "Vendedor: Patrícia Lins", "Risco alto",
  and "Sem compras há 90 dias" are shown

#### Scenario: Calculation date of each risk

- **WHEN** the API returns "Construtora Boa Vista" calculated at
  2026-12-06T15:00:00Z and "Elétrica Olinda" calculated at
  2026-11-29T15:00:00Z
- **THEN** the item of "Construtora Boa Vista" shows "Calculado em
  06/12/2026" and the item of "Elétrica Olinda" shows "Calculado em
  29/11/2026"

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
action, offered on every platform. On the home view, the same refresh SHALL
also fetch the pending alerts again, so the "Avisos" card shows the new ones
(MH-02); when that fetch fails, the card SHALL keep the alerts it showed. While
refreshing, "Buscando no servidor do portal…" SHALL be shown. The home view
SHALL be titled "Esta semana" and, below the title, SHALL show the line "Olá,
{first name} · Atualizado às HH:mm" with the local time of the last successful
fetch. While the last fetch failed for lack of connection, the line SHALL end
with " (sem conexão)". Before any numbers have been loaded, the line SHALL be
"Olá, {first name}".

#### Scenario: Refresh the home numbers

- **WHEN** the home view shows numbers and the manager uses "Atualizar"
- **THEN** the weekly revenue, the overdue customers, and the churn risks are
  requested again and the new numbers are shown

#### Scenario: Refresh the home alerts

- **WHEN** the "Avisos" card shows "3" and "2 contratos · 1 pedido", the portal
  now reports 1 contract notice and no order, and the manager uses "Atualizar"
  on the home view
- **THEN** the pending alerts are requested again and the card shows "1" and
  "1 contrato · 0 pedidos"

#### Scenario: Refresh the home alerts without a connection

- **WHEN** the "Avisos" card shows "3" and the manager uses "Atualizar" on the
  home view without a connection
- **THEN** the card still shows "3" and "2 contratos · 1 pedido"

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
