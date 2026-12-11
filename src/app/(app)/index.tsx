import Head from "expo-router/head";

import { useAlertsRefresh, useAlertsSummary } from "@/features/manager-alerts";
import { HomeScreen } from "@/features/manager-home";

export default function Home() {
  // The home card shows the alerts of Avisos; the route composes the two
  // features, which never import each other (R2).
  const alerts = useAlertsSummary();
  const refreshAlerts = useAlertsRefresh();
  return (
    <>
      <Head>
        <title>DistriLux · Início</title>
      </Head>
      <HomeScreen alerts={alerts} onRefreshAlerts={refreshAlerts} />
    </>
  );
}
