import { z } from "zod";

/**
 * Schema de validación para boletas (tickets)
 */

// Validación de tipo de boleta
const ticketTypeSchema = z.enum(["ingreso", "egreso"], {
  errorMap: () => ({ message: "Tipo de boleta inválido" }),
});

// Validación de moneda
const currencySchema = z.enum(["ARS", "USD"], {
  errorMap: () => ({ message: "Moneda inválida" }),
});

// Validación de estado
const statusSchema = z.enum(["pendiente", "pagada", "cancelada"], {
  errorMap: () => ({ message: "Estado inválido" }),
});

/**
 * Schema para items de boleta
 */
export const ticketItemSchema = z
  .object({
    material_id: z.string().uuid("ID de material inválido"),

    quantity: z
      .number()
      .positive("La cantidad debe ser mayor a 0")
      .finite("La cantidad debe ser un número válido"),

    unit_price: z
      .number()
      .min(0, "El precio unitario no puede ser negativo")
      .finite("El precio debe ser un número válido"),

    discount_percentage: z
      .number()
      .min(0, "El descuento no puede ser negativo")
      .max(100, "El descuento no puede exceder 100%")
      .default(0),

    line_total: z
      .number()
      .min(0, "El total de línea no puede ser negativo")
      .finite("El total debe ser un número válido"),
  })
  .refine(
    (data) => {
      // Validar que el total sea correcto
      const expectedTotal =
        data.quantity * data.unit_price * (1 - data.discount_percentage / 100);
      const diff = Math.abs(data.line_total - expectedTotal);
      return diff < 0.01; // Tolerancia para decimales
    },
    {
      message:
        "El total de línea no coincide con cantidad × precio - descuento",
      path: ["line_total"],
    }
  );

/**
 * Schema para crear una boleta
 */
export const createTicketSchema = z.object({
  ticket_type: ticketTypeSchema,

  client_id: z.string().uuid("ID de cliente inválido").optional().nullable(),

  currency: currencySchema,

  subtotal: z.number().min(0, "El subtotal no puede ser negativo").default(0),

  discount_percentage: z
    .number()
    .min(0, "El descuento no puede ser negativo")
    .max(100, "El descuento no puede exceder 100%")
    .default(0),

  discount_amount: z
    .number()
    .min(0, "El descuento no puede ser negativo")
    .default(0),

  total_amount: z
    .number()
    .positive("El total debe ser mayor a 0")
    .finite("El total debe ser un número válido"),

  status: statusSchema.default("pendiente"),

  payment_date: z
    .string()
    .datetime("Fecha de pago inválida")
    .optional()
    .nullable(),

  notes: z
    .string()
    .max(500, "Las notas no pueden exceder 500 caracteres")
    .optional()
    .nullable(),

  created_by: z.string().uuid("ID de usuario inválido").optional().nullable(),
});

/**
 * Schema completo con items para crear boleta
 */
export const createTicketWithItemsSchema = z
  .object({
    ticketData: createTicketSchema,
    items: z
      .array(ticketItemSchema)
      .min(1, "Debe incluir al menos un material")
      .max(50, "No puede incluir más de 50 materiales"),
  })
  .refine(
    (data) => {
      // Validar que el subtotal coincida con la suma de items
      const itemsTotal = data.items.reduce(
        (sum, item) => sum + item.line_total,
        0
      );
      const diff = Math.abs(data.ticketData.subtotal - itemsTotal);
      return diff < 0.01; // Tolerancia para decimales
    },
    {
      message: "El subtotal no coincide con la suma de los items",
      path: ["ticketData", "subtotal"],
    }
  )
  .refine(
    (data) => {
      // Validar que el total_amount sea correcto
      const expectedTotal =
        data.ticketData.subtotal - data.ticketData.discount_amount;
      const diff = Math.abs(data.ticketData.total_amount - expectedTotal);
      return diff < 0.01;
    },
    {
      message: "El total no coincide con subtotal - descuento",
      path: ["ticketData", "total_amount"],
    }
  );

/**
 * Schema para actualizar estado de boleta
 */
export const updateTicketStatusSchema = z
  .object({
    id: z.string().uuid("ID de boleta inválido"),
    status: statusSchema,
    payment_date: z.string().datetime("Fecha de pago inválida").optional(),
  })
  .refine(
    (data) => {
      // Si el estado es "pagada", debe tener fecha de pago
      if (data.status === "pagada") {
        return !!data.payment_date;
      }
      return true;
    },
    {
      message: "Las boletas pagadas deben tener fecha de pago",
      path: ["payment_date"],
    }
  );

/**
 * Schema para actualizar boleta con items (solo pendientes)
 */
export const updateTicketSchema = z.object({
  ticket_type: ticketTypeSchema,

  client_id: z.string().uuid("ID de cliente inválido").optional().nullable(),

  currency: currencySchema,

  subtotal: z.number().min(0, "El subtotal no puede ser negativo").default(0),

  discount_percentage: z
    .number()
    .min(0, "El descuento no puede ser negativo")
    .max(100, "El descuento no puede exceder 100%")
    .default(0),

  discount_amount: z
    .number()
    .min(0, "El descuento no puede ser negativo")
    .default(0),

  total_amount: z
    .number()
    .positive("El total debe ser mayor a 0")
    .finite("El total debe ser un número válido"),

  notes: z
    .string()
    .max(500, "Las notas no pueden exceder 500 caracteres")
    .optional()
    .nullable(),
});

export const updateTicketWithItemsSchema = z
  .object({
    ticketId: z.string().uuid("ID de boleta inválido"),
    ticketData: updateTicketSchema,
    items: z
      .array(ticketItemSchema)
      .min(1, "Debe incluir al menos un material")
      .max(50, "No puede incluir más de 50 materiales"),
  })
  .refine(
    (data) => {
      const itemsTotal = data.items.reduce(
        (sum, item) => sum + item.line_total,
        0
      );
      const diff = Math.abs(data.ticketData.subtotal - itemsTotal);
      return diff < 0.01;
    },
    {
      message: "El subtotal no coincide con la suma de los items",
      path: ["ticketData", "subtotal"],
    }
  )
  .refine(
    (data) => {
      const expectedTotal =
        data.ticketData.subtotal - data.ticketData.discount_amount;
      const diff = Math.abs(data.ticketData.total_amount - expectedTotal);
      return diff < 0.01;
    },
    {
      message: "El total no coincide con subtotal - descuento",
      path: ["ticketData", "total_amount"],
    }
  );

/**
 * Schema para cancelar boleta con motivo
 */
export const cancelTicketSchema = z.object({
  id: z.string().uuid("ID de boleta inválido"),
  cancelled_reason: z
    .string()
    .min(10, "El motivo debe tener al menos 10 caracteres")
    .max(500, "El motivo no puede exceder 500 caracteres"),
  cancelled_by: z.string().uuid("ID de usuario inválido"),
});

/**
 * Tipos inferidos de los schemas
 */
export type TicketItemInput = z.infer<typeof ticketItemSchema>;
export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type CreateTicketWithItemsInput = z.infer<
  typeof createTicketWithItemsSchema
>;
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type UpdateTicketWithItemsInput = z.infer<
  typeof updateTicketWithItemsSchema
>;
export type CancelTicketInput = z.infer<typeof cancelTicketSchema>;

/**
 * Helper para validar boleta antes de enviar a BD
 */
export function validateTicket(data: unknown) {
  return createTicketWithItemsSchema.parse(data);
}

/**
 * Safe parse para validación sin throw
 */
export function safeValidateTicket(data: unknown) {
  return createTicketWithItemsSchema.safeParse(data);
}
