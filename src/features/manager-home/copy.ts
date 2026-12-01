/**
 * Product copy of the manager home (US-016). Until indicator data arrives in
 * Sprint 3, every card and tab states that it is empty (MH-02, MH-03).
 */

export const HOME_COPY = {
  period: "Esta semana",
  cards: [
    "Faturamento da semana",
    "Clientes em atraso",
    "Clientes em risco",
    "Por vendedor",
    "Avisos",
  ],
  emptyCard: "Os dados aparecerão aqui em breve.",
  risk: {
    title: "Clientes em risco",
    empty: "Os clientes em risco aparecerão aqui em breve.",
  },
  alerts: {
    title: "Avisos",
    empty: "Os avisos aparecerão aqui em breve.",
  },
} as const;
