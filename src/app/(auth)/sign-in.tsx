import Head from "expo-router/head";

import { SignInScreen } from "@/features/manager-auth";

export default function SignIn() {
  return (
    <>
      <Head>
        <title>DistriLux · Entrar</title>
      </Head>
      <SignInScreen />
    </>
  );
}
