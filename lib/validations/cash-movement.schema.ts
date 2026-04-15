import { z } from "zod";

/**
 * Schema de validación para movimientos de caja
 */

// Validación de tipo de movimiento
const movementTypeSchema = z.enum(["ingreso", "egreso"], {
  errorMap: () => ({ message: "Tipo de movimiento inválido" }),
});

// Validación de moneda
const currencySchema = z.enum(["ARS", "USD"], {
  errorMap: () => ({ message: "Moneda inválida" }),
});

// Categorías comunes de movimientos
const categorySchema = z
  .enum(
    [
      "Venta de material",
      "Compra de material",
      "Pago a proveedor",
      "Cobro a cliente",
      "Gastos operativos",
      "Retiro",
      "Depósito",
      "Ajuste",
      "Otro",
    ],
    {
      errorMap: () => ({ message: "Categoría inválida" }),
    }
  )
  .or(z.string().min(2, "La categoría debe tener al menos 2 caracteres"));

/**
 * Schema para crear un movimiento de caja
 */
export const createCashMovementSchema = z.object({
  movement_type: movementTypeSchema,

  category: categorySchema,

  currency: currencySchema,

  amount: z
    .number()
    .positive("El monto debe ser mayor a 0")
    .finite("El monto debe ser un número válido")
    .refine(
      (val) => {
        // Validar que no tenga más de 2 decimales
        return Number.isInteger(val * 100);
      },
      {
        message: "El monto no puede tener más de 2 decimales",
      }
    ),

  description: z
    .string()
    .min(5, "La descripción debe tener al menos 5 caracteres")
    .max(500, "La descripción no puede exceder 500 caracteres")
    .trim(),

  ticket_id: z.string().uuid("ID de boleta inválido").optional().nullable(),

  created_by: z.string().uuid("ID de usuario inválido").optional().nullable(),
});

/**
 * Schema para consultar balance
 */
export const getCashBalanceSchema = z.object({
  currency: currencySchema,
});

/**
 * Schema para consultar movimientos por período
 */
export const getMovementsByPeriodSchema = z
  .object({
    startDate: z
      .string()
      .datetime("Fecha de inicio inválida")
      .or(
        z
          .string()
          .regex(
            /^\d{4}-\d{2}-\d{2}$/,
            "Formato de fecha inválido (YYYY-MM-DD)"
          )
      ),

    endDate: z
      .string()
      .datetime("Fecha de fin inválida")
      .or(
        z
          .string()
          .regex(
            /^\d{4}-\d{2}-\d{2}$/,
            "Formato de fecha inválido (YYYY-MM-DD)"
          )
      ),
  })
  .refine(
    (data) => {
      // Validar que la fecha de inicio sea anterior a la de fin
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return start <= end;
    },
    {
      message: "La fecha de inicio debe ser anterior o igual a la fecha de fin",
      path: ["startDate"],
    }
  );

/**
 * Schema para estadísticas de caja
 */
export const getCashStatsSchema = z
  .object({
    startDate: z
      .string()
      .datetime("Fecha de inicio inválida")
      .or(
        z
          .string()
          .regex(
            /^\d{4}-\d{2}-\d{2}$/,
            "Formato de fecha inválido (YYYY-MM-DD)"
          )
      )
      .optional(),

    endDate: z
      .string()
      .datetime("Fecha de fin inválida")
      .or(
        z
          .string()
          .regex(
            /^\d{4}-\d{2}-\d{2}$/,
            "Formato de fecha inválido (YYYY-MM-DD)"
          )
      )
      .optional(),
  })
  .refine(
    (data) => {
      // Si ambas fechas están presentes, validar el orden
      if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        return start <= end;
      }
      return true;
    },
    {
      message: "La fecha de inicio debe ser anterior o igual a la fecha de fin",
      path: ["startDate"],
    }
  );

/**
 * Tipos inferidos de los schemas
 */
export type CreateCashMovementInput = z.infer<typeof createCashMovementSchema>;
export type GetCashBalanceInput = z.infer<typeof getCashBalanceSchema>;
export type GetMovementsByPeriodInput = z.infer<
  typeof getMovementsByPeriodSchema
>;
export type GetCashStatsInput = z.infer<typeof getCashStatsSchema>;

/**
 * Helper para validar movimiento antes de enviar a BD
 */
export function validateCashMovement(data: unknown) {
  return createCashMovementSchema.parse(data);
}

/**
 * Safe parse para validación sin throw
 */
export function safeValidateCashMovement(data: unknown) {
  return createCashMovementSchema.safeParse(data);
}
