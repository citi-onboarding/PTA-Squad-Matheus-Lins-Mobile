/**
 * Product copy of the manager home (US-016): manager-home MH-02, MH-03, and
 * MH-05 to MH-07. Times come already formatted by `@/shared/utils`.
 */

export const HOME_COPY = {
  period: "Esta semana",
  /** The header line (MH-06): greeting, fetch time, and connection state. */
  headerLine: (firstName: string, time: string | null, offline: boolean) =>
    `Olá, ${firstName}${time ? ` · Atualizado às ${time}` : ""}${
      offline ? " (sem conexão)" : ""
    }`,
  refresh: "Atualizar",
  retry: "Tentar novamente",
  refreshing: "Buscando no servidor do portal…",
  loading: "Buscando os números…",
  cards: {
    revenue: "Faturamento da semana",
    overdue: "Clientes em atraso",
    risk: "Clientes em risco",
    bySeller: "Por vendedor",
    alerts: "Avisos",
  },
  emptyCard: "Os dados aparecerão aqui em breve.",
  comparison: (amount: string, percent: string | null) =>
    percent === null
      ? `${amount} em relação à semana anterior (sem percentual: a semana anterior não teve faturamento)`
      : `${amount} (${percent}) em relação à semana anterior`,
  riskSplit: (high: number, medium: number) =>
    `${String(high)} alto · ${String(medium)} médio`,
  openRisk: "Abre a lista de clientes em risco",
  problem: {
    offline: (fetchedAt: string) =>
      `Sem conexão. Mostrando os últimos números, buscados em ${fetchedAt}.`,
    failed: (fetchedAt: string) =>
      `Não foi possível atualizar agora. Mostrando os últimos números, buscados em ${fetchedAt}.`,
    offlineNoData: "Sem conexão. Verifique sua internet e tente novamente.",
    failedNoData: "Não foi possível carregar os números agora.",
  },
  risk: {
    title: "Clientes em risco",
    subtitle: "Risco alto e médio de parar de comprar",
    loading: "Buscando os clientes em risco…",
    empty: "Nenhum cliente em risco alto ou médio.",
    offline: "Sem conexão. A lista aparece quando a conexão voltar.",
    failed: "Não foi possível carregar os clientes em risco.",
    seller: (seller: string) => `Vendedor: ${seller}`,
    band: { HIGH: "Risco alto", MEDIUM: "Risco médio", LOW: "Risco baixo" },
  },
  alerts: {
    title: "Avisos",
    empty: "Os avisos aparecerão aqui em breve.",
  },
} as const;
