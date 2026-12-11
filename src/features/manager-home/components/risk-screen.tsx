import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/shared/floating-tab-bar";

import {
  Alert,
  Button,
  GlassCard,
  ScreenHeader,
  StatusText,
} from "@/shared/components";
import { formatDate } from "@/shared/utils";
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

  const clearance = useTabBarClearance();

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas">
      <ScrollView
        contentContainerClassName="gap-4 px-4 py-4"
        // MH-10: the last item stays above the floating tab bar.
        contentContainerStyle={{ paddingBottom: clearance }}
        scrollIndicatorInsets={{ bottom: clearance }}
        refreshControl={
          <RefreshControl
            refreshing={phase === "refreshing"}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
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
          <StatusText>{HOME_COPY.refreshing}</StatusText>
        )}
        {phase === "loading" && <StatusText>{risk.loading}</StatusText>}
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
      <View className="flex-row items-start justify-between gap-2">
        <Text className="flex-1 font-display-bold text-base text-text">
          {customer.name}
        </Text>
        <Text
          className={`shrink-0 self-start rounded-pill border px-3 py-1 font-bold text-xs ${bandStyle[customer.band]}`}
        >
          {risk.band[customer.band]}
        </Text>
      </View>
      <Text className="font-sans text-sm text-text-secondary">
        {risk.seller(customer.seller)}
      </Text>
      <Text className="font-sans text-text">{customer.mainReason}</Text>
      <Text className="font-sans text-sm text-text-secondary">
        {risk.calculatedAt(formatDate(customer.calculatedAt))}
      </Text>
    </GlassCard>
  );
}
