import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSession } from "@/providers";
import { Alert, Button, ScreenHeader, StatusText } from "@/shared/components";
import { useTabBarClearance } from "@/shared/floating-tab-bar";
import { formatTime } from "@/shared/utils";
import { colors } from "@/styles/tokens";

import { useAlerts } from "../hooks/use-alerts";
import { type AlertSnapshot, readAlerts } from "../services/alerts-service";

import { ContractCard, FinanceCard } from "./alert-cards";

type AlertsState = ReturnType<typeof useAlerts>;
const AlertsContext = createContext<AlertsState | null>(null);

export function AlertsProvider({ children }: { children: ReactNode }) {
  const state = useAlerts();
  const { refresh } = state;
  // Load on sign-in so the Avisos tab shows its count before it is opened.
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return (
    <AlertsContext.Provider value={state}>{children}</AlertsContext.Provider>
  );
}

/** Pending alerts by kind, or null while none are loaded or stored. */
export type AlertsSummary = { contracts: number; orders: number } | null;

export function useAlertsSummary(): AlertsSummary {
  const snapshot = useContext(AlertsContext)?.snapshot;
  return snapshot
    ? { contracts: snapshot.contracts.length, orders: snapshot.orders.length }
    : null;
}

const noRefresh = () => Promise.resolve();

/** Fetches the alerts again, as Avisos does; a no-op outside the provider. */
export function useAlertsRefresh(): () => Promise<void> {
  return useContext(AlertsContext)?.refresh ?? noRefresh;
}

export function useAlertsCount() {
  const summary = useAlertsSummary();
  return summary ? summary.contracts + summary.orders : 0;
}

export function AlertsScreen() {
  const state = useContext(AlertsContext);
  if (!state) throw new Error("AlertsScreen requires AlertsProvider.");
  const { refresh } = state;
  // Opening Avisos fetches again on purpose, so the lists are fresh on arrival.
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return <AlertsContent {...state} />;
}

export function OfflineAlerts({ children }: { children: ReactNode }) {
  const { retry } = useSession();
  const [snapshot, setSnapshot] = useState<AlertSnapshot | null>(null);
  useEffect(() => {
    let active = true;
    void readAlerts()
      .then((value) => {
        if (active) setSnapshot(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return snapshot ? (
    <AlertsContent
      snapshot={snapshot}
      loading={false}
      problem="offline"
      handleError={false}
      handling={null}
      refresh={retry}
      coldOffline
    />
  ) : (
    children
  );
}

type ContentProps = Omit<AlertsState, "handle"> & {
  handle?: AlertsState["handle"];
  coldOffline?: boolean;
};

function AlertsContent({
  snapshot,
  loading,
  problem,
  handleError,
  handling,
  refresh,
  handle,
  coldOffline,
}: ContentProps) {
  const clearance = useTabBarClearance();
  const refreshing = loading && snapshot !== null;
  const offline = problem === "offline";

  return (
    <SafeAreaView
      edges={coldOffline ? ["top", "bottom"] : ["top"]}
      className="flex-1 bg-canvas"
    >
      <ScrollView
        contentContainerClassName="gap-4 px-4 py-4"
        contentContainerStyle={
          coldOffline ? undefined : { paddingBottom: clearance }
        }
        scrollIndicatorInsets={coldOffline ? undefined : { bottom: clearance }}
        refreshControl={
          <RefreshControl
            testID="alerts-refresh"
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        <ScreenHeader
          title="Avisos"
          subtitle="Prazos de contratos e pedidos aguardando o financeiro."
          action={
            <Button
              label={coldOffline ? "Tentar novamente" : "Atualizar"}
              variant="secondary"
              onPress={refresh}
              loading={refreshing}
              disabled={handling !== null}
            />
          }
        />
        {loading && (
          <StatusText>
            {refreshing ? "Atualizando avisos…" : "Carregando avisos…"}
          </StatusText>
        )}
        {problem && (
          <Alert announce tone={offline ? "warning" : "error"}>
            {offline
              ? "Sem conexão. Verifique sua internet e tente novamente."
              : "Não foi possível carregar os avisos."}
          </Alert>
        )}
        {handleError && (
          <Alert announce tone="error">
            Não foi possível marcar o contrato como tratado.
          </Alert>
        )}
        {snapshot && (
          <>
            <StatusText>{`Atualizado às ${formatTime(snapshot.fetchedAt)}`}</StatusText>
            {snapshot.contracts.length === 0 &&
              snapshot.orders.length === 0 && (
                <Text className="font-sans text-text-secondary">
                  Nenhum aviso agora
                </Text>
              )}
            <Section title="Contratos">
              {snapshot.contracts.map((notice, index) => (
                <ContractCard
                  key={notice.contractId}
                  notice={notice}
                  index={index}
                  onHandle={() => void handle?.(notice.contractId)}
                  loading={handling === notice.contractId}
                  disabled={offline || loading || handling !== null}
                />
              ))}
            </Section>
            <Section title="Pedidos">
              {snapshot.orders.map((order, index) => (
                <FinanceCard key={order.orderId} order={order} index={index} />
              ))}
            </Section>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text
        accessibilityRole="header"
        className="font-display-bold text-lg text-text"
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
