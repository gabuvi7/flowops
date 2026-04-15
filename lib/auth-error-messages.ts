/**
 * Mensajes en español para errores de Supabase Auth (login, recuperación, etc.).
 */

export type AuthErrorPresentation = {
  title: string;
  description?: string;
};

const LOGIN_BY_CODE: Record<string, AuthErrorPresentation> = {
  invalid_credentials: {
    title: "Correo o contraseña incorrectos",
    description: "",
  },
  email_not_confirmed: {
    title: "Correo sin confirmar",
    description:
      "Revisa tu bandeja de entrada y confirma tu cuenta antes de iniciar sesión.",
  },
  user_banned: {
    title: "Cuenta no disponible",
    description:
      "Tu cuenta no puede acceder en este momento. Contacta al administrador.",
  },
  over_request_rate_limit: {
    title: "Demasiados intentos",
    description: "Espera un minuto e inténtalo de nuevo.",
  },
  user_not_found: {
    title: "Hubo un error al iniciar sesión",
    description:
      "Verifica el email y la contraseña o contacta al administrador.",
  },
  email_address_invalid: {
    title: "Hubo un error al iniciar sesión",
    description:
      "Verifica el email y la contraseña o contacta al administrador.",
  },
};

const RESET_BY_CODE: Record<string, AuthErrorPresentation> = {
  over_email_send_rate_limit: {
    title: "Espera antes de reenviar",
    description: "Intenta nuevamente en unos minutos.",
  },
  over_request_rate_limit: {
    title: "Demasiados intentos",
    description: "Espera un momento e inténtalo de nuevo.",
  },
  user_not_found: {
    title: "Hubo un error al iniciar sesión",
    description:
      "Comprueba que esté bien escrito. Si es nuevo, debe darte de alta un administrador.",
  },
  email_address_invalid: {
    title: "Hubo un error al iniciar sesión",
    description:
      "Verifica el email y la contraseña o contacta al administrador.",
  },
};

function presentationFromEnglishMessage(
  raw: string,
  intent: "signIn" | "resetPassword",
): AuthErrorPresentation | null {
  const m = raw.toLowerCase();

  if (
    m.includes("invalid login credentials") ||
    m.includes("invalid credentials")
  ) {
    return LOGIN_BY_CODE.invalid_credentials;
  }
  if (m.includes("email not confirmed")) {
    return LOGIN_BY_CODE.email_not_confirmed;
  }
  if (m.includes("user banned") || m.includes("banned")) {
    return LOGIN_BY_CODE.user_banned;
  }
  if (
    m.includes("rate limit") ||
    m.includes("too many requests") ||
    m.includes("security purposes") ||
    m.includes("once every")
  ) {
    return intent === "resetPassword"
      ? RESET_BY_CODE.over_email_send_rate_limit
      : LOGIN_BY_CODE.over_request_rate_limit;
  }
  if (m.includes("user not found")) {
    return intent === "resetPassword"
      ? RESET_BY_CODE.user_not_found
      : LOGIN_BY_CODE.user_not_found;
  }
  if (m.includes("invalid email")) {
    return intent === "resetPassword"
      ? RESET_BY_CODE.email_address_invalid
      : LOGIN_BY_CODE.email_address_invalid;
  }

  return null;
}

function getCode(error: unknown): string | undefined {
  if (error && typeof error === "object" && "code" in error) {
    const c = (error as { code?: unknown }).code;
    return typeof c === "string" ? c : undefined;
  }
  return undefined;
}

function getMessage(error: unknown): string | undefined {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    return typeof msg === "string" ? msg : undefined;
  }
  return undefined;
}

export function getAuthErrorPresentation(
  error: unknown,
  intent: "signIn" | "resetPassword" = "signIn",
): AuthErrorPresentation {
  if (typeof error === "string") {
    return { title: error };
  }

  const code = getCode(error);
  const message = getMessage(error);

  const byCode = intent === "signIn" ? LOGIN_BY_CODE : RESET_BY_CODE;
  if (code && byCode[code]) {
    return byCode[code];
  }

  if (message) {
    const fromEnglish = presentationFromEnglishMessage(message, intent);
    if (fromEnglish) return fromEnglish;
  }

  return {
    title:
      intent === "signIn"
        ? "No pudimos iniciar sesión"
        : "No pudimos enviar el correo",
    description:
      "Inténtalo de nuevo en unos momentos. Si el problema continúa, avisa al administrador.",
  };
}
