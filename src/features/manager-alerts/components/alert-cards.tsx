import { Text } from "react-native";

import { Button, GlassCard } from "@/shared/components";
import { formatBRL } from "@/shared/utils";

import type { ContractNotice, FinanceAlert } from "../services/alerts-service";

type ContractCardProps = {
  notice: ContractNotice;
  index: number;
  onHandle: () => void;
  loading: boolean;
  disabled: boolean;
};

export function ContractCard({
  notice,
  index,
  onHandle,
  loading,
  disabled,
}: ContractCardProps) {
  const deadline = notice.noticeDeadline.split("-").reverse().join("/");
  return (
    <GlassCard index={index}>
      <CardTitle>{notice.customerName}</CardTitle>
      <Detail>{`Contrato ${notice.number} · Prazo de aviso: ${deadline}`}</Detail>
      <NoticeStatus status={notice.status} />
      <Button
        label="Marcar como tratado"
        accessibilityLabel={`Marcar como tratado: contrato ${notice.number}`}
        variant="secondary"
        onPress={onHandle}
        loading={loading}
        disabled={disabled}
      />
    </GlassCard>
  );
}

export function FinanceCard({
  order,
  index,
}: {
  order: FinanceAlert;
  index: number;
}) {
  return (
    <GlassCard index={index}>
      <CardTitle>{order.customerName}</CardTitle>
      <Detail>{`Pedido ${order.orderId} · Vendedor: ${order.sellerName}`}</Detail>
      <Text className="font-display-bold text-base text-text">
        {formatBRL(order.totalCents)}
      </Text>
      <Detail>{`${order.businessDaysWaiting} dias úteis aguardando o financeiro`}</Detail>
    </GlassCard>
  );
}

function CardTitle({ children }: { children: string }) {
  return (
    <Text className="font-display-bold text-base text-text">{children}</Text>
  );
}

function Detail({ children }: { children: string }) {
  return (
    <Text className="font-sans text-sm text-text-secondary">{children}</Text>
  );
}

function NoticeStatus({ status }: { status: ContractNotice["status"] }) {
  const overdue = status === "NOTICE_OVERDUE";
  const tone = overdue
    ? "border-error bg-error-surface text-error"
    : "border-warning bg-warning-surface text-warning";
  return (
    <Text
      className={`self-start rounded-pill border px-3 py-1 font-bold text-xs ${tone}`}
    >
      {overdue ? "Prazo vencido" : "Prazo próximo"}
    </Text>
  );
}
