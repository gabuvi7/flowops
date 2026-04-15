import { z } from "zod";

/**
 * Schema para movimientos de cuenta corriente de clientes
 */

/**
 * Tipo de movimiento
 */
export const movementTypeSchema = z.enum(["debito", "credito"], {
  errorMap: () => ({ message: "Tipo de movimiento inválido" }),
});

/**
 * Schema para crear un movimiento manual (pago)
 */
export const createClientPaymentSchema = z.object({
  client_id: z.string().uuid("ID de cliente inválido"),

  currency: z.enum(["ARS", "USD"], {
    errorMap: () => ({ message: "Moneda debe ser ARS o USD" }),
  }),

  amount: z
    .number()
    .positive("El monto debe ser mayor a 0")
    .finite("El monto debe ser un número válido"),

  description: z
    .string()
    .min(5, "La descripción debe tener al menos 5 caracteres")
    .max(500, "La descripción no puede exceder 500 caracteres"),

  notes: z
    .string()
    .max(1000, "Las notas no pueden exceder 1000 caracteres")
    .optional()
    .nullable(),

  created_by: z.string().uuid("ID de usuario inválido").optional().nullable(),
});

/**
 * Schema para filtrar movimientos
 */
export const filterClientMovementsSchema = z.object({
  client_id: z.string().uuid("ID de cliente inválido"),

  currency: z.enum(["ARS", "USD", "ALL"]).optional(),

  movement_type: z.enum(["debito", "credito", "ALL"]).optional(),

  date_from: z.string().datetime().optional(),

  date_to: z.string().datetime().optional(),

  limit: z.number().int().positive().max(1000).default(100).optional(),

  offset: z.number().int().nonnegative().default(0).optional(),
});

/**
 * Tipos inferidos
 */
export type CreateClientPayment = z.infer<typeof createClientPaymentSchema>;
export type FilterClientMovements = z.infer<typeof filterClientMovementsSchema>;
export type MovementType = z.infer<typeof movementTypeSchema>;

/**
 * Schema para respuesta de movimiento
 */
export const clientAccountMovementSchema = z.object({
  id: z.string().uuid(),
  client_id: z.string().uuid(),
  movement_type: movementTypeSchema,
  currency: z.enum(["ARS", "USD"]),
  amount: z.number(),
  balance_after: z.number(),
  ticket_id: z.string().uuid().nullable(),
  description: z.string(),
  notes: z.string().nullable(),
  created_by: z.string().uuid().nullable(),
  created_at: z.string().datetime(),
});

export type ClientAccountMovement = z.infer<typeof clientAccountMovementSchema>;
