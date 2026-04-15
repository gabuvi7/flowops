/**
 * Servicio de logging centralizado
 *
 * En desarrollo: logs a consola
 * En producción: puede integrarse con servicios como Sentry, LogRocket, Datadog, etc.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
  userId?: string;
  context?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === "development";
  private isProduction = process.env.NODE_ENV === "production";

  /**
   * Log para debugging (solo en desarrollo)
   */
  debug(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.debug(`🔍 [DEBUG] ${message}`, data || "");
    }
  }

  /**
   * Log informativo
   */
  info(message: string, data?: any): void {
    const entry = this.createLogEntry("info", message, data);

    if (this.isDevelopment) {
      console.info(`ℹ️ [INFO] ${message}`, data || "");
    }

    this.sendToExternalService(entry);
  }

  /**
   * Log de advertencia
   */
  warn(message: string, data?: any): void {
    const entry = this.createLogEntry("warn", message, data);

    if (this.isDevelopment) {
      console.warn(`⚠️ [WARN] ${message}`, data || "");
    }

    this.sendToExternalService(entry);
  }

  /**
   * Log de error (siempre se registra)
   */
  error(message: string, data?: any): void {
    const entry = this.createLogEntry("error", message, data);

    // En desarrollo mostramos en consola
    if (this.isDevelopment) {
      console.error(`❌ [ERROR] ${message}`, data || "");
    }

    // En producción enviamos a servicio externo
    this.sendToExternalService(entry);
  }

  /**
   * Log de evento de negocio (para analytics)
   */
  event(eventName: string, properties?: Record<string, any>): void {
    if (this.isDevelopment) {
      console.log(`📊 [EVENT] ${eventName}`, properties || "");
    }

    // Aquí puedes integrar con analytics (Google Analytics, Mixpanel, etc.)
    this.sendToAnalytics(eventName, properties);
  }

  /**
   * Crea una entrada de log estructurada
   */
  private createLogEntry(
    level: LogLevel,
    message: string,
    data?: any
  ): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
      // Puedes agregar más contexto aquí
      context:
        typeof window !== "undefined" ? window.location.pathname : "server",
    };
  }

  /**
   * Envía logs a servicio externo
   * TODO: Integrar con Sentry, LogRocket, Datadog, etc.
   */
  private sendToExternalService(entry: LogEntry): void {
    if (!this.isProduction) return;

    // Ejemplo: Integración con Sentry
    // if (window.Sentry) {
    //   if (entry.level === 'error') {
    //     window.Sentry.captureException(new Error(entry.message), {
    //       extra: entry.data,
    //     });
    //   } else {
    //     window.Sentry.captureMessage(entry.message, entry.level);
    //   }
    // }

    // Por ahora, solo lo guardamos localmente o enviamos a un endpoint
    // En producción, deberías implementar esto
    if (typeof window !== "undefined" && entry.level === "error") {
      // Podrías hacer un fetch a tu endpoint de logging
      // fetch('/api/logs', {
      //   method: 'POST',
      //   body: JSON.stringify(entry),
      // }).catch(() => {
      //   // Silenciosamente falla si no puede enviar logs
      // });
    }
  }

  /**
   * Envía eventos a servicio de analytics
   */
  private sendToAnalytics(
    eventName: string,
    properties?: Record<string, any>
  ): void {
    if (!this.isProduction) return;

    // Ejemplo: Google Analytics 4
    // if (window.gtag) {
    //   window.gtag('event', eventName, properties);
    // }

    // Ejemplo: Mixpanel
    // if (window.mixpanel) {
    //   window.mixpanel.track(eventName, properties);
    // }
  }
}

// Singleton del logger
export const logger = new Logger();

// Helper para errores de API
export function logApiError(
  endpoint: string,
  error: any,
  context?: Record<string, any>
): void {
  logger.error(`API Error en ${endpoint}`, {
    endpoint,
    error: error?.message || error,
    status: error?.status,
    ...context,
  });
}

// Helper para errores de Supabase
export function logSupabaseError(
  operation: string,
  error: any,
  context?: Record<string, any>
): void {
  logger.error(`Supabase Error en ${operation}`, {
    operation,
    code: error?.code,
    message: error?.message,
    details: error?.details,
    hint: error?.hint,
    ...context,
  });
}
