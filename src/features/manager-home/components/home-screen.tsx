import { router } from "expo-router";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/shared/floating-tab-bar";

import { useSession } from "@/providers";
import type { IndicatorSnapshot } from "@/services/storage";
import {
  Alert,
  Button,
  CardTitle,
  GlassCard,
  HeroCard,
  KpiValue,
  ScreenHeader,
  StatusText,
  TABULAR,
} from "@/shared/components";
import {
  formatBRL,
  formatDateTime,
  formatSignedBRL,
  formatSignedPercent,
  formatTime,
} from "@/shared/utils";
import { colors } from "@/styles/tokens";

import { HOME_COPY } from "../copy";
import type { FetchPhase, FetchProblem } from "../hooks/fetch-state";
import { useWeeklyIndicators } from "../hooks/use-weekly-indicators";

/**
 * Pending alerts by kind, from Avisos; null while none are known (MH-02). The
 * route passes them in: this mirrors `AlertsSummary` of manager-alerts,
 * because a feature never imports another (R2).
 */
export type HomeAlerts = { contracts: number; orders: number } | null;

/**
 * The manager's home (US-016, US-017): the numbers of the week read from the
 * portal and the pending alerts (MH-02), refresh (MH-06), and the last numbers
 * without a connection (MH-07). The screen only renders; `useWeeklyIndicators`
 * fetches, and the alerts arrive as a prop.
 */
export function HomeScreen({
  alerts = null,
  onRefreshAlerts,
}: {
  alerts?: HomeAlerts;
  /** Fetches the alerts again with the numbers (MH-06). */
  onRefreshAlerts?: () => Promise<void>;
}) {
  const { user } = useSession();
  const firstName = user?.name.trim().split(/\s+/)[0] ?? "";
  const {
    numbers,
    phase,
    problem,
    refresh: refreshNumbers,
  } = useWeeklyIndicators();
  const refresh = () => {
    void onRefreshAlerts?.();
    return refreshNumbers();
  };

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
          title={HOME_COPY.period}
          caption={HOME_COPY.headerLine(
            firstName,
            numbers ? formatTime(numbers.fetchedAt) : null,
            problem === "offline",
          )}
          action={
            <Button
              label={HOME_COPY.refresh}
              variant="secondary"
              onPress={() => void refresh()}
              loading={phase === "refreshing"}
            />
          }
        />
        <Status phase={phase} hasNumbers={numbers !== null} />
        {problem && (
          <ProblemBanner
            problem={problem}
            numbers={numbers}
            onRetry={() => void refresh()}
          />
        )}
        <Indicators numbers={numbers} alerts={alerts} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Status({
  phase,
  hasNumbers,
}: {
  phase: FetchPhase;
  hasNumbers: boolean;
}) {
  if (phase === "refreshing")
    return <StatusText>{HOME_COPY.refreshing}</StatusText>;
  if (phase === "loading" && !hasNumbers)
    return <StatusText>{HOME_COPY.loading}</StatusText>;
  return null;
}

function ProblemBanner({
  problem,
  numbers,
  onRetry,
}: {
  problem: FetchProblem;
  numbers: IndicatorSnapshot | null;
  onRetry: () => void;
}) {
  if (numbers) {
    const fetchedAt = formatDateTime(numbers.fetchedAt);
    return (
      <Alert tone="warning" announce>
        {HOME_COPY.problem[problem](fetchedAt)}
      </Alert>
    );
  }
  return (
    <View className="gap-3">
      <Alert tone={problem === "offline" ? "warning" : "error"} announce>
        {problem === "offline"
          ? HOME_COPY.problem.offlineNoData
          : HOME_COPY.problem.failedNoData}
      </Alert>
      <Button label={HOME_COPY.retry} onPress={onRetry} />
    </View>
  );
}

function Indicators({
  numbers,
  alerts,
}: {
  numbers: IndicatorSnapshot | null;
  alerts: HomeAlerts;
}) {
  const { cards } = HOME_COPY;
  return (
    <>
      <HeroCard index={0}>
        <CardTitle>{cards.revenue}</CardTitle>
        {numbers && (
          <>
            <KpiValue highlighted>
              {formatBRL(numbers.revenue.totalCents)}
            </KpiValue>
            <Text
              style={TABULAR}
              className="font-sans text-sm text-text-secondary"
            >
              {HOME_COPY.comparison(
                formatSignedBRL(numbers.revenue.variationCents),
                numbers.revenue.variationPercent === null
                  ? null
                  : formatSignedPercent(numbers.revenue.variationPercent),
              )}
            </Text>
          </>
        )}
      </HeroCard>
      <GlassCard index={1}>
        <CardTitle>{cards.overdue}</CardTitle>
        {numbers && <KpiValue>{String(numbers.overdueCount)}</KpiValue>}
      </GlassCard>
      <GlassCard
        index={2}
        label={cards.risk}
        hint={HOME_COPY.openRisk}
        onActivate={() => router.navigate("/risk")}
      >
        <CardTitle>{cards.risk}</CardTitle>
        {numbers && (
          <>
            <KpiValue>
              {String(numbers.risk.high + numbers.risk.medium)}
            </KpiValue>
            <Text
              style={TABULAR}
              className="font-sans text-sm text-text-secondary"
            >
              {HOME_COPY.riskSplit(numbers.risk.high, numbers.risk.medium)}
            </Text>
          </>
        )}
      </GlassCard>
      <GlassCard
        index={3}
        label={cards.alerts}
        hint={HOME_COPY.openAlerts}
        onActivate={() => router.navigate("/alerts")}
      >
        <CardTitle>{cards.alerts}</CardTitle>
        {alerts && (
          <>
            <KpiValue>{String(alerts.contracts + alerts.orders)}</KpiValue>
            <Text
              style={TABULAR}
              className="font-sans text-sm text-text-secondary"
            >
              {HOME_COPY.alertsSplit(alerts.contracts, alerts.orders)}
            </Text>
          </>
        )}
      </GlassCard>
    </>
  );
}
