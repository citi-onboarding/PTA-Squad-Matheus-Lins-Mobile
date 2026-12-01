import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Alert, Button, Input } from "@/shared/components";

import { useSignInForm } from "../hooks/use-sign-in-form";

/** Manager sign-in with the portal email and password (US-016, US-001). */
export function SignInScreen() {
  const form = useSignInForm();

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="flex-grow justify-center gap-6 px-4 py-8"
        >
          <View className="gap-2">
            <Text className="font-heading text-base text-text">
              DistriLux<Text className="text-primary">.</Text>
            </Text>
            <Text
              accessibilityRole="header"
              className="font-title text-3xl tracking-tight text-text"
            >
              Área da gerência
            </Text>
            <Text className="font-sans text-text-secondary">
              Use o mesmo e-mail e senha do portal.
            </Text>
          </View>

          <View className="gap-4">
            <Input
              label="E-mail"
              value={form.email}
              onChangeText={form.setEmail}
              error={form.errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <Input
              label="Senha"
              value={form.password}
              onChangeText={form.setPassword}
              error={form.errors.password}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
            />
          </View>

          {form.message && <Alert>{form.message}</Alert>}

          <Button
            label="Entrar"
            onPress={form.submit}
            loading={form.submitting}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
