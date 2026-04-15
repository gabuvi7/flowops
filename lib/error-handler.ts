import { ZodError } from "zod";
import { logger, logSupabaseError } from "./logger";

/**
 * Tipos de errores personalizados
 */
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public isOperational: boolean = true,
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message, "VALIDATION_ERROR", 400);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "No autorizado") {
    super(message, "AUTHENTICATION_ERROR", 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "No tienes permisos para esta acción") {
    super(message, "AUTHORIZATION_ERROR", 403);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = "Recurso") {
    super(`${resource} no encontrado`, "NOT_FOUND", 404);
  }
}

export class DatabaseError extends AppError {
  constructor(
    message: string,
    public originalError?: any,
  ) {
    super(message, "DATABASE_ERROR", 500);
  }
}

/** Sin red / fetch abortado — distinto de JWT expirado u otros errores de API */
export class NetworkError extends AppError {
  constructor(
    message: string = "Error de conexión. Por favor, verifica tu internet e intenta de nuevo.",
  ) {
    super(message, "NETWORK_ERROR", 503);
  }
}

/**
 * Fallos típicos de red en el navegador (offline, DNS, CORS mal configurado también puede verse así).
 */
export function isLikelyNetworkFailure(error: unknown): boolean {
  if (error instanceof TypeError && error.message.includes("fetch")) {
    return true;
  }
  if (!error || typeof error !== "object") {
    return false;
  }
  const e = error as { message?: string; name?: string };
  const msg = (e.message ?? "").toLowerCase();
  const name = (e.name ?? "").toLowerCase();
  if (msg.includes("failed to fetch")) return true;
  if (msg.includes("networkerror") || name.includes("networkerror")) return true;
  if (msg.includes("load failed")) return true; // Safari
  if (msg.includes("net::err")) return true; // Chrome en URL bar style messages
  return false;
}

/**
 * Mensaje claro para violaciones UNIQUE (Postgres 23505 / PostgREST).
 * Solo el email debe ser único en usuarios; full_name puede repetirse.
 */
export function mapPostgresUniqueViolationMessage(error: {
  message?: string;
  details?: string;
}): string | null {
  const text = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
  if (
    text.includes("email") ||
    text.includes("(email)") ||
    text.includes("users_email")
  ) {
    return "Ya existe un usuario con ese correo electrónico.";
  }
  if (
    text.includes("full_name") ||
    text.includes("(full_name)") ||
    text.includes("users_full_name")
  ) {
    return "Comuniquese con el administrador del sistema para resolver este problema.";
  }
  return null;
}

/**
 * Maneja errores de Supabase y los convierte en errores tipados
 */
export function handleSupabaseError(error: any, context?: string): AppError {
  logSupabaseError(context || "unknown", error);

  if (isLikelyNetworkFailure(error)) {
    return new NetworkError();
  }

  // Errores de autenticación
  if (error.message?.includes("JWT") || error.message?.includes("token")) {
    return new AuthenticationError(
      "Sesión expirada. Por favor, inicia sesión nuevamente.",
    );
  }

  // Errores de autorización (RLS)
  if (error.code === "42501" || error.code === "PGRST301") {
    return new AuthorizationError(
      "No tienes permisos para realizar esta acción.",
    );
  }

  // Errores de validación (clave duplicada)
  if (error.code === "23505") {
    const duplicateMsg = mapPostgresUniqueViolationMessage(error);
    return new ValidationError(
      duplicateMsg ??
        "Ese valor ya está en uso. Revise los datos e intente de nuevo.",
    );
  }

  if (error.code === "23503") {
    return new ValidationError(
      "La operación viola restricciones de integridad de datos.",
    );
  }

  if (error.code === "23502") {
    return new ValidationError("Faltan campos requeridos.");
  }

  // Error de not found
  if (error.code === "PGRST116") {
    return new NotFoundError();
  }

  // Error genérico de base de datos
  return new DatabaseError(error.message || "Error en la base de datos", error);
}

/**
 * Obtiene un mensaje de error user-friendly
 */
export function getUserFriendlyMessage(error: any): string {
  // Si es un AppError, devolver su mensaje
  if (error instanceof AppError) {
    return error.message;
  }

  if (error instanceof ZodError) {
    const messages = [
      ...new Set(error.issues.map((issue) => issue.message).filter(Boolean)),
    ];
    if (messages.length === 0) {
      return "Los datos ingresados no son válidos.";
    }
    if (messages.length === 1) {
      return messages[0];
    }
    return messages.slice(0, 3).join(" · ");
  }

  if (isLikelyNetworkFailure(error)) {
    return "Error de conexión. Por favor, verifica tu internet e intenta de nuevo.";
  }

  if (
    error instanceof DatabaseError &&
    isLikelyNetworkFailure({ message: error.message })
  ) {
    return "Error de conexión. Por favor, verifica tu internet e intenta de nuevo.";
  }

  // Errores de timeout
  if (error.name === "AbortError" || error.message?.includes("timeout")) {
    return "La operación tardó demasiado. Por favor, intenta de nuevo.";
  }

  // Error genérico
  return "Ha ocurrido un error inesperado. Por favor, intenta de nuevo.";
}

/**
 * Determina si un error debe mostrarse al usuario
 */
export function shouldShowToUser(error: any): boolean {
  // Siempre mostrar AppErrors operacionales
  if (error instanceof AppError && error.isOperational) {
    return true;
  }

  if (error instanceof ZodError) {
    return true;
  }

  // No mostrar errores de programación en producción
  // Importación dinámica para evitar ciclos de dependencia
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction) {
    return false;
  }

  return true;
}

/**
 * Wrapper para manejar errores async de forma consistente
 */
export async function handleAsync<T>(
  promise: Promise<T>,
  errorContext?: string,
): Promise<[T | null, AppError | null]> {
  try {
    const data = await promise;
    return [data, null];
  } catch (error) {
    logger.error(`Error en ${errorContext || "operación async"}`, error);

    const appError =
      error instanceof AppError
        ? error
        : handleSupabaseError(error, errorContext);

    return [null, appError];
  }
}

/**
 * Retry logic para operaciones que pueden fallar temporalmente
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000,
): Promise<T> {
  let lastError: any;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      logger.warn(`Intento ${i + 1} de ${maxRetries} falló`, error);

      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }

  throw lastError;
}
