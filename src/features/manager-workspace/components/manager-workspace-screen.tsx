import { ManagerWorkspace } from "@/shared/components/manager-workspace";

export function ManagerWorkspaceScreen() {
  return (
    <ManagerWorkspace
      rows={[{ label: "Valor em aberto", cents: 3500000 }]}
      credit={{ limitCents: 5000000, usedCents: 3500000, percent: 70 }}
      history={[{ label: "Ativo", timestamp: "28/11/2026" }]}
    />
  );
}
