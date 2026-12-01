import { useRef, useState } from "react";

import { useSession } from "@/providers";
import { HttpError } from "@/services/http";

/**
 * The sign-in form's state: validation before any request (MA-02) and the
 * fixed message for every failure (MA-03, MA-04).
 */

export const MESSAGES = {
  emptyEmail: "Informe o e-mail.",
  invalidEmail: "Informe um e-mail válido.",
  emptyPassword: "Informe a senha.",
  wrongCredentials: "E-mail ou senha incorretos",
  noConnection: "Sem conexão. Verifique sua internet e tente novamente.",
  generic: "Não foi possível entrar agora. Tente novamente em instantes.",
  refused: "O acesso ao app é só para a gerência",
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = { email?: string; password?: string };

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email) errors.email = MESSAGES.emptyEmail;
  else if (!EMAIL_PATTERN.test(email)) errors.email = MESSAGES.invalidEmail;
  if (!password) errors.password = MESSAGES.emptyPassword;
  return errors;
}

function messageFor(error: unknown): string {
  if (error instanceof HttpError) {
    if (error.isNetworkError) return MESSAGES.noConnection;
    if (error.status === 401) return MESSAGES.wrongCredentials;
    if (error.status === 429) {
      const detail = (error.body as { detail?: unknown } | null)?.detail;
      if (typeof detail === "string" && detail) return detail;
    }
  }
  return MESSAGES.generic;
}

export function useSignInForm() {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  async function submit() {
    if (inFlight.current) return;
    const trimmed = email.trim();
    const found = validate(trimmed, password);
    setErrors(found);
    setMessage(null);
    if (found.email || found.password) return;

    inFlight.current = true;
    setSubmitting(true);
    try {
      const outcome = await signIn(trimmed, password);
      if (outcome === "refused") {
        setMessage(MESSAGES.refused);
        setPassword("");
      }
    } catch (error) {
      setMessage(messageFor(error));
      setPassword("");
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    errors,
    message,
    submitting,
    submit,
  };
}
