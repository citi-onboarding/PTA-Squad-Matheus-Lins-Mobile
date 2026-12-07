import { Wallet } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/styles/tokens";

import { Button } from "./button";
import { StatusBadge } from "./workspace-controls";

export type Row = { label: string; cents: number };
export type Credit = { limitCents: number; usedCents: number; percent: number };
export type Entry = { label: string; timestamp: string };
const format = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
export const reais = (cents: number) => format.format(cents / 100);

export function Card({
  children,
  onActivate,
}: {
  children: ReactNode;
  onActivate?: () => void;
}) {
  if (onActivate) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onActivate}
        className="min-h-12 rounded-card-compact border border-hairline bg-glass-top p-4 active:bg-surface-interactive"
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View className="min-w-0 gap-4 rounded-card-compact border border-hairline bg-glass-top p-4">
      {children}
    </View>
  );
}

export function ResponsiveTable({
  rows,
  width,
  onOpen,
}: {
  rows: Row[];
  width: number;
  onOpen?: () => void;
}) {
  return (
    <View className="gap-3">
      {rows.map(({ label, cents }) => (
        <View
          key={label}
          className={
            width >= 600
              ? "flex-row flex-wrap items-center justify-between gap-3"
              : "gap-3"
          }
        >
          <Text className="font-medium text-text-secondary">{label}</Text>
          <Text
            className="font-sans text-text"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {reais(cents)}
          </Text>
          {onOpen && (
            <Button
              label="Abrir registro"
              variant="secondary"
              onPress={onOpen}
            />
          )}
        </View>
      ))}
    </View>
  );
}

export function CreditLimitCard({ credit }: { credit: Credit }) {
  const bounded = Math.min(100, Math.max(0, credit.percent));
  return (
    <Card>
      <View className="flex-row items-center gap-2.5">
        <Wallet size={18} color={colors["text-accent"]} accessible={false} />
        <Text
          accessibilityRole="header"
          className="shrink font-heading text-xl text-text"
        >
          Limite de crédito
        </Text>
      </View>
      <View className="gap-1">
        <Text className="font-medium text-sm text-text-secondary">
          Crédito utilizado
        </Text>
        <Text
          className="font-title text-3xl tracking-tight text-text"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {reais(credit.usedCents)}
        </Text>
        <Text className="font-sans text-sm text-text-secondary">
          Limite: {reais(credit.limitCents)}
        </Text>
      </View>
      <View className="gap-2 border-t border-divider pt-3">
        <Text className="font-medium text-sm text-text">
          {credit.percent}% utilizado
        </Text>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Utilização do crédito"
          accessibilityValue={{ min: 0, max: 100, now: bounded }}
          className="h-2.5 rounded-pill bg-progress-track"
        >
          <View
            className="h-full rounded-pill bg-primary"
            style={{ width: `${bounded}%` }}
          />
        </View>
      </View>
    </Card>
  );
}

export function Timeline({ entries }: { entries: Entry[] }) {
  return (
    <View className="gap-3">
      {entries.map(({ label, timestamp }) => (
        <View
          key={label + timestamp}
          className="flex-row flex-wrap items-center justify-between gap-3"
        >
          <StatusBadge label={label} />
          <Text className="font-sans text-text-secondary">{timestamp}</Text>
        </View>
      ))}
    </View>
  );
}

export function MobileActionBar({ children }: { children: ReactNode }) {
  return (
    <View className="flex-row flex-wrap items-center justify-end gap-3 border-t border-divider pt-4">
      {children}
    </View>
  );
}
