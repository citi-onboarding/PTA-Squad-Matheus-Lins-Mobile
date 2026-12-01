import Head from "expo-router/head";

import { HomeScreen } from "@/features/manager-home";

export default function Home() {
  return (
    <>
      <Head>
        <title>DistriLux · Início</title>
      </Head>
      <HomeScreen />
    </>
  );
}
