import { useState, useCallback } from "react";
import { z } from "zod";
import { ValidationError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { toast } from "sonner";

/**
 * Hook personalizado para manejar validación de formularios con Zod
 *
 * @example
 * ```typescript
 * const { validate, errors, clearErrors, setFieldError } = useFormValidation();
 *
 * const handleSubmit = async (e) => {
 *   e.preventDefault();
 *   const formData = { name: e.target.name.value };
 *
 *   const result = validate(clientSchema, formData);
 *   if (!result.success) {
 *     toast.error("Por favor, corrige los errores del formulario");
 *     return;
 *   }
 *
 *   // Usar result.data (validado y tipado)
 *   await createClient.mutateAsync(result.data);
 * };
 * ```
 */
export function useFormValidation<T extends z.ZodTypeAny = z.ZodTypeAny>() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * Valida datos contra un schema de Zod
   * Retorna { success: true, data } si la validación pasa
   * Retorna { success: false, errors } si falla
   */
  const validate = useCallback(
    <S extends z.ZodTypeAny>(
      schema: S,
      data: unknown
    ):
      | { success: true; data: z.infer<S>; errors: null }
      | { success: false; data: null; errors: Record<string, string> } => {
      try {
        const validatedData = schema.parse(data);

        // Limpiar errores si la validación pasa
        setErrors({});

        logger.debug("Validación exitosa", { schema: schema._def.typeName });

        return { success: true, data: validatedData, errors: null };
      } catch (error) {
        if (error instanceof z.ZodError) {
          // Convertir ZodError a un objeto de errores por campo
          const fieldErrors: Record<string, string> = {};

          error.errors.forEach((err) => {
            const path = err.path.join(".");
            fieldErrors[path] = err.message;
          });

          setErrors(fieldErrors);

          logger.warn("Errores de validación", { errors: fieldErrors });

          return { success: false, data: null, errors: fieldErrors };
        }

        // Si el error no es de Zod, re-throw
        logger.error("Error inesperado en validación", error);
        throw error;
      }
    },
    []
  );

  /**
   * Validación "safe" que no modifica el estado
   * Útil para validaciones intermedias sin mostrar errores
   */
  const validateSilent = useCallback(
    <S extends z.ZodTypeAny>(schema: S, data: unknown) => {
      const result = schema.safeParse(data);
      return result.success
        ? { success: true as const, data: result.data }
        : { success: false as const, errors: result.error };
    },
    []
  );

  /**
   * Valida un solo campo
   */
  const validateField = useCallback(
    <S extends z.ZodTypeAny>(
      schema: S,
      fieldName: string,
      value: unknown
    ): boolean => {
      try {
        // Crear un schema temporal solo para este campo
        const fieldSchema = z.object({ [fieldName]: schema });
        fieldSchema.parse({ [fieldName]: value });

        // Limpiar error del campo si valida
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[fieldName];
          return newErrors;
        });

        return true;
      } catch (error) {
        if (error instanceof z.ZodError) {
          const fieldError = error.errors[0];
          setErrors((prev) => ({
            ...prev,
            [fieldName]: fieldError?.message || "Error de validación",
          }));
          return false;
        }
        return false;
      }
    },
    []
  );

  /**
   * Establece un error manualmente para un campo
   */
  const setFieldError = useCallback((fieldName: string, message: string) => {
    setErrors((prev) => ({
      ...prev,
      [fieldName]: message,
    }));
  }, []);

  /**
   * Limpia todos los errores
   */
  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  /**
   * Limpia el error de un campo específico
   */
  const clearFieldError = useCallback((fieldName: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  /**
   * Verifica si hay errores
   */
  const hasErrors = Object.keys(errors).length > 0;

  /**
   * Obtiene el error de un campo específico
   */
  const getFieldError = useCallback(
    (fieldName: string): string | undefined => {
      return errors[fieldName];
    },
    [errors]
  );

  /**
   * Muestra todos los errores en toasts
   */
  const showErrors = useCallback(() => {
    Object.entries(errors).forEach(([field, message]) => {
      toast.error(`${field}: ${message}`);
    });
  }, [errors]);

  /**
   * Convierte errores de Zod a un ValidationError de nuestra app
   */
  const toValidationError = useCallback(
    (message: string = "Errores de validación") => {
      return new ValidationError(message, errors);
    },
    [errors]
  );

  return {
    // Métodos de validación
    validate,
    validateSilent,
    validateField,

    // Estado de errores
    errors,
    hasErrors,
    getFieldError,

    // Manipulación de errores
    setFieldError,
    clearErrors,
    clearFieldError,
    showErrors,
    toValidationError,
  };
}

/**
 * Hook especializado para formularios React Hook Form con Zod
 * Compatible con zodResolver pero con funciones adicionales
 */
export function useZodForm<T extends z.ZodTypeAny>(schema: T) {
  const validation = useFormValidation<T>();

  /**
   * Wrapper para onSubmit que valida antes de ejecutar
   */
  const createSubmitHandler = useCallback(
    <D = z.infer<T>>(
      onValid: (data: D) => void | Promise<void>,
      onInvalid?: (errors: Record<string, string>) => void
    ) => {
      return async (data: unknown) => {
        const result = validation.validate(schema, data);

        if (result.success) {
          await onValid(result.data as D);
        } else {
          logger.warn("Formulario inválido", { errors: result.errors });
          toast.error("Por favor, corrige los errores del formulario");

          if (onInvalid) {
            onInvalid(result.errors);
          }
        }
      };
    },
    [schema, validation]
  );

  return {
    ...validation,
    createSubmitHandler,
  };
}
