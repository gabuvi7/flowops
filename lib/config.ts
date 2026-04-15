import { z } from "zod";

/**
 * Schema de validación para variables de entorno
 * Usando Zod para asegurar que todas las variables requeridas estén presentes
 * y tengan el formato correcto al iniciar la aplicación.
 */
const envSchema = z.object({
  // ==========================================
  // SUPABASE (REQUERIDO)
  // ==========================================
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url("La URL de Supabase debe ser válida")
    .describe("URL del proyecto de Supabase"),

  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, "La clave anónima de Supabase es requerida")
    .describe("Clave pública (anon) de Supabase"),

  // ==========================================
  // ENTORNO
  // ==========================================
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development")
    .describe("Entorno de ejecución de la aplicación"),

  // ==========================================
  // DESARROLLO (OPCIONAL)
  // ==========================================
  NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL: z
    .string()
    .url()
    .optional()
    .describe("URL de redirección personalizada para desarrollo (OAuth)"),

  // ==========================================
  // FEATURES Y CONFIGURACIÓN (OPCIONAL)
  // ==========================================
  ENABLE_CONSOLE_LOGS: z
    .string()
    .transform((v) => v === "true")
    .optional()
    .default("false")
    .describe("Habilitar logs en consola (útil para debugging)"),

  ENABLE_QUERY_DEVTOOLS: z
    .string()
    .transform((v) => v === "true")
    .optional()
    .default("false")
    .describe("Habilitar React Query DevTools"),

  // ==========================================
  // SEGURIDAD (OPCIONAL)
  // ==========================================
  RATE_LIMIT_MAX_REQUESTS: z
    .string()
    .transform((v) => parseInt(v, 10))
    .optional()
    .default("100")
    .describe("Número máximo de requests por ventana de tiempo"),

  RATE_LIMIT_WINDOW_MS: z
    .string()
    .transform((v) => parseInt(v, 10))
    .optional()
    .default("60000")
    .describe("Ventana de tiempo para rate limiting en milisegundos"),
});

/**
 * Tipo inferido del schema para TypeScript
 */
export type Config = z.infer<typeof envSchema>;

/**
 * Función helper para validar y parsear las variables de entorno
 */
function validateEnv(): Config {
  // En desarrollo, mostrar advertencia si faltan variables
  if (process.env.NODE_ENV === "development") {
    const missingVars: string[] = [];

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
      missingVars.push("NEXT_PUBLIC_SUPABASE_URL");
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      missingVars.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    }

    if (missingVars.length > 0) {
      console.warn(
        "\n⚠️  Variables de entorno faltantes:",
        "\n   " + missingVars.join("\n   "),
        "\n   Crea un archivo .env.local con estas variables.",
        "\n   Ver .env.example para más detalles.\n"
      );
    }
  }

  // Intentar parsear las variables
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.warn("\n⚠️  Variables de entorno inválidas o faltantes\n");
    console.warn("Detalles:");

    const errors = parsed.error.flatten().fieldErrors;
    Object.entries(errors).forEach(([key, messages]) => {
      console.warn(`  - ${key}: ${messages?.join(", ")}`);
    });

    console.warn(
      "\n💡 La aplicación continuará con valores por defecto (modo desarrollo)"
    );
    console.warn("   Ver .env.example para configuración completa.\n");

    // Retornar valores por defecto en lugar de lanzar error
    return {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY:
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
      NODE_ENV:
        (process.env.NODE_ENV as "development" | "test" | "production") ||
        "development",
      NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL:
        process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL,
      ENABLE_CONSOLE_LOGS: false,
      ENABLE_QUERY_DEVTOOLS: false,
      RATE_LIMIT_MAX_REQUESTS: 100,
      RATE_LIMIT_WINDOW_MS: 60000,
    } as Config;
  }

  return parsed.data;
}

/**
 * Configuración global de la aplicación
 * Validada y tipada automáticamente con Zod
 *
 * @example
 * ```typescript
 * import { config } from '@/lib/config';
 *
 * const supabaseUrl = config.NEXT_PUBLIC_SUPABASE_URL;
 * const isProduction = config.NODE_ENV === 'production';
 * ```
 */
export const config = validateEnv();

/**
 * Helper para verificar si estamos en desarrollo
 */
export const isDevelopment = config.NODE_ENV === "development";

/**
 * Helper para verificar si estamos en producción
 */
export const isProduction = config.NODE_ENV === "production";

/**
 * Helper para verificar si estamos en test
 */
export const isTest = config.NODE_ENV === "test";

/**
 * Helper para verificar si Supabase está configurado
 * (útil para mostrar mensajes de configuración en la UI)
 */
export const isSupabaseConfigured = () => {
  return !!(
    config.NEXT_PUBLIC_SUPABASE_URL && config.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
};

/**
 * Exportar configuración por categoría para mejor organización
 */
export const supabaseConfig = {
  url: config.NEXT_PUBLIC_SUPABASE_URL,
  anonKey: config.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  devRedirectUrl: config.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL,
} as const;

export const featureFlags = {
  enableConsoleLogs: config.ENABLE_CONSOLE_LOGS,
  enableQueryDevtools: config.ENABLE_QUERY_DEVTOOLS,
} as const;

export const securityConfig = {
  rateLimitMaxRequests: config.RATE_LIMIT_MAX_REQUESTS,
  rateLimitWindowMs: config.RATE_LIMIT_WINDOW_MS,
} as const;
