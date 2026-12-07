import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Alert, Button, GlassCard, ScreenHeader } from "@/shared/components";
import { colors } from "@/styles/tokens";

import { HOME_COPY } from "../copy";
import { useAtRiskCustomers } from "../hooks/use-at-risk-customers";
import type { AtRiskCustomer, RiskBand } from "../services/indicators-service";

const { risk } = HOME_COPY;

/**
 * Risco (MH-05, MH-06): customers at high or medium churn risk, in the API
 * order. The band is always written out, never shown by colour alone.
 */
export function RiskScreen() {
  const { customers, phase, problem, refresh } = useAtRiskCustomers();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <ScrollView
        contentContainerClassName="gap-4 px-4 py-4"
        refreshControl={
          <RefreshControl
            refreshing={phase === "refreshing"}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <ScreenHeader
          title={risk.title}
          subtitle={risk.subtitle}
          action={
            <Button
              label={HOME_COPY.refresh}
              variant="secondary"
              onPress={() => void refresh()}
              loading={phase === "refreshing"}
            />
          }
        />
        {phase === "refreshing" && (
          <Text
            accessibilityLiveRegion="polite"
            className="font-sans text-sm text-text-secondary"
          >
            {HOME_COPY.refreshing}
          </Text>
        )}
        {phase === "loading" && (
          <Text
            accessibilityLiveRegion="polite"
            className="font-sans text-sm text-text-secondary"
          >
            {risk.loading}
          </Text>
        )}
        {problem && (
          <View className="gap-3">
            <Alert tone={problem === "offline" ? "warning" : "error"} announce>
              {risk[problem]}
            </Alert>
            <Button label={HOME_COPY.retry} onPress={() => void refresh()} />
          </View>
        )}
        {customers?.length === 0 && (
          <Text className="font-sans text-text-secondary">{risk.empty}</Text>
        )}
        {customers?.map((customer, index) => (
          <CustomerItem key={customer.code} customer={customer} index={index} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const bandStyle: Record<RiskBand, string> = {
  HIGH: "border-error bg-error-surface text-error",
  MEDIUM: "border-warning bg-warning-surface text-warning",
  LOW: "border-control-border bg-neutral-surface text-neutral",
};

function CustomerItem({
  customer,
  index,
}: {
  customer: AtRiskCustomer;
  index: number;
}) {
  return (
    <GlassCard index={index}>
      <View className="flex-row flex-wrap items-start justify-between gap-2">
        <Text className="shrink font-display-bold text-base text-text">
          {customer.name}
        </Text>
        <Text
          className={`rounded-pill border px-3 py-1 font-bold text-xs ${bandStyle[customer.band]}`}
        >
          {risk.band[customer.band]}
        </Text>
      </View>
      <Text className="font-sans text-sm text-text-secondary">
        {risk.seller(customer.seller)}
      </Text>
      <Text className="font-sans text-text">{customer.mainReason}</Text>
    </GlassCard>
  );
}
