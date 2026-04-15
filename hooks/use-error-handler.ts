"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import {
  getUserFriendlyMessage,
  shouldShowToUser,
  AppError,
} from "@/lib/error-handler";
import { logger } from "@/lib/logger";

/**
 * Hook personalizado para manejo consistente de errores en componentes
 */
export function useErrorHandler() {
  /**
   * Maneja un error y muestra notificación al usuario
   */
  const handleError = useCallback((error: any, context?: string) => {
    // Log del error
    logger.error(
      context || "Error en componente",
      error instanceof Error ? error : { error }
    );

    // Determinar si mostrar al usuario
    if (shouldShowToUser(error)) {
      const message = getUserFriendlyMessage(error);
      toast.error(message);
    } else {
      // Producción: no exponer detalles técnicos; el error ya quedó en logger
      toast.error(
        "Ha ocurrido un error. Inténtelo de nuevo o contacte al administrador si persiste."
      );
    }
  }, []);

  /**
   * Wrapper para funciones async que maneja errores automáticamente
   */
  const withErrorHandling = useCallback(
    <T>(fn: () => Promise<T>, context?: string) => {
      return async (): Promise<T | null> => {
        try {
          return await fn();
        } catch (error) {
          handleError(error, context);
          return null;
        }
      };
    },
    [handleError]
  );

  /**
   * Muestra un mensaje de éxito
   */
  const showSuccess = useCallback((message: string) => {
    toast.success(message);
  }, []);

  /**
   * Muestra un mensaje de información
   */
  const showInfo = useCallback((message: string) => {
    toast.info(message);
  }, []);

  /**
   * Muestra un mensaje de advertencia
   */
  const showWarning = useCallback((message: string) => {
    toast.warning(message);
  }, []);

  return {
    handleError,
    withErrorHandling,
    showSuccess,
    showInfo,
    showWarning,
  };
}

/**
 * Hook para manejo de errores en formularios
 */
export function useFormErrorHandler() {
  const { handleError } = useErrorHandler();

  const handleFormError = useCallback(
    (error: any) => {
      if (error instanceof AppError && "fields" in error) {
        // Si es un error de validación con campos específicos
        const validationError = error as any;
        if (validationError.fields) {
          // Mostrar primer error de campo
          const firstFieldError = Object.values(
            validationError.fields
          )[0] as string;
          toast.error(firstFieldError);
          return;
        }
      }

      // Manejar como error normal
      handleError(error, "Error en formulario");
    },
    [handleError]
  );

  return { handleFormError };
}
