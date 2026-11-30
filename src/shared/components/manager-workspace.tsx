import { History, LayoutGrid } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/styles/tokens";

import { Button } from "./button";
import {
  Alert,
  Input,
  LoadingIndicator,
  Modal,
  Tabs,
  Toast,
} from "./workspace-controls";
import {
  Card,
  CreditLimitCard,
  MobileActionBar,
  reais,
  ResponsiveTable,
  Timeline,
  type Credit,
  type Entry,
  type Row,
} from "./workspace-records";

type Props = {
  state?: "loading" | "empty" | "error" | "offline" | "denied";
  width?: number;
  fieldError?: string;
  notice?: string;
  snapshot?: { cents: number; fetchedAt: string };
  rows?: Row[];
  credit?: Credit;
  history?: Entry[];
  onRetry?: () => void;
  onOpen?: () => void;
  dialogOpen?: boolean;
  onDismiss?: () => void;
};

function WorkspaceStatus({
  state,
  snapshot,
  onRetry,
}: {
  state: NonNullable<Props["state"]>;
  snapshot?: Props["snapshot"];
  onRetry?: Props["onRetry"];
}) {
  return (
    <Card>
      {state === "denied" && (
        <Alert>O acesso é exclusivo para a gerência.</Alert>
      )}
      {state === "loading" && <LoadingIndicator />}
      {state === "empty" && (
        <Text className="font-sans text-text">Nenhum registro disponível.</Text>
      )}
      {state === "error" && <Alert>Não foi possível carregar os dados.</Alert>}
      {state === "offline" && (
        <>
          <Text
            accessibilityLiveRegion="polite"
            className="font-medium text-warning"
          >
            Sem conexão.
          </Text>
          {snapshot && (
            <View className="gap-2">
              <Text className="font-sans text-text">
                {reais(snapshot.cents)}
              </Text>
              <Text className="font-sans text-text-secondary">
                Última consulta: {snapshot.fetchedAt}
              </Text>
            </View>
          )}
        </>
      )}
      {onRetry && state !== "denied" && state !== "loading" && (
        <Button label="Tente novamente" onPress={onRetry} />
      )}
    </Card>
  );
}

export function ManagerWorkspace({
  state,
  width,
  fieldError,
  notice,
  snapshot,
  rows,
  credit,
  history,
  onRetry,
  onOpen,
  dialogOpen = false,
  onDismiss,
}: Props) {
  const dimensions = useWindowDimensions();
  const [detailsOpen, setDetailsOpen] = useState(dialogOpen);
  const contentWidth = width ?? dimensions.width;
  const sideBySide = contentWidth >= 768 && dimensions.fontScale <= 1.25;

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-5 px-4 py-4"
        >
          <View className="gap-4 border-b border-divider pb-5">
            <View className="flex-row items-center gap-2.5">
              <LayoutGrid
                size={18}
                color={colors["text-accent"]}
                accessible={false}
              />
              <Text className="font-heading text-base text-text">
                DistriLux<Text className="text-primary">.</Text>
              </Text>
            </View>
            <Text
              accessibilityRole="header"
              className="font-title text-3xl tracking-tight text-text"
            >
              Área da gerência
            </Text>
          </View>
          {state ? (
            <WorkspaceStatus
              state={state}
              snapshot={snapshot}
              onRetry={onRetry}
            />
          ) : (
            <>
              {credit && <CreditLimitCard credit={credit} />}
              <View
                className={sideBySide ? "flex-row items-start gap-5" : "gap-5"}
              >
                <View
                  className={sideBySide ? "min-w-0 flex-[1.35]" : "min-w-0"}
                >
                  <Card>
                    <Input
                      label="Busca"
                      error={fieldError}
                      leadingIcon="search"
                    />
                    <Toast message={notice} />
                    <Tabs
                      sections={[
                        {
                          label: "Visão geral",
                          content: rows ? (
                            <ResponsiveTable
                              rows={rows}
                              width={
                                sideBySide ? contentWidth / 2 : contentWidth
                              }
                              onOpen={onOpen}
                            />
                          ) : null,
                        },
                        {
                          label: "Histórico",
                          content: (
                            <Text className="font-sans text-text-secondary">
                              Consulte os eventos registrados abaixo.
                            </Text>
                          ),
                        },
                      ]}
                    />
                  </Card>
                </View>
                {history && (
                  <View className={sideBySide ? "min-w-0 flex-1" : "min-w-0"}>
                    <Card>
                      <View className="flex-row items-center gap-2.5">
                        <History
                          size={18}
                          color={colors["text-accent"]}
                          accessible={false}
                        />
                        <Text
                          accessibilityRole="header"
                          className="font-heading text-xl text-text"
                        >
                          Eventos
                        </Text>
                      </View>
                      <Timeline entries={history} />
                    </Card>
                  </View>
                )}
              </View>
              <MobileActionBar>
                <Button label="Detalhes" onPress={() => setDetailsOpen(true)} />
              </MobileActionBar>
              {detailsOpen && (
                <Modal
                  title="Detalhes"
                  onClose={() => {
                    setDetailsOpen(false);
                    onDismiss?.();
                  }}
                >
                  <Text className="font-sans text-text">
                    Informações da área da gerência.
                  </Text>
                </Modal>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
