import Head from "expo-router/head";

import { ManagerWorkspaceScreen } from "@/features/manager-workspace";

export default function Index() {
  return (
    <>
      <Head>
        <title>DistriLux · Área da gerência</title>
      </Head>
      <ManagerWorkspaceScreen />
    </>
  );
}
