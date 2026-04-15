import { z } from "zod";

/**
 * Schema de validación para clientes
 */

// Validación de tipo de documento
const documentTypeSchema = z.enum(["DNI", "CUIT"], {
  errorMap: () => ({ message: "Tipo de documento inválido" }),
});

// Validación de tipo de cliente
const clientTypeSchema = z.enum(["particular", "empresa"], {
  errorMap: () => ({ message: "Tipo de cliente inválido" }),
});

// Validación de tipo de persona
const personTypeSchema = z.enum(
  ["particular", "persona_fisica", "persona_juridica"],
  {
    errorMap: () => ({ message: "Tipo de persona inválido" }),
  }
);

// Validación de DNI (8 dígitos)
const dniRegex = /^\d{8}$/;

// Validación de CUIT (formato XX-XXXXXXXX-X)
const cuitRegex = /^\d{2}-\d{8}-\d{1}$/;

/**
 * Schema base para cliente
 */
const baseClientSchema = z
  .object({
    client_type: clientTypeSchema,

    first_name: z
      .string()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(50, "El nombre no puede exceder 50 caracteres")
      .or(z.literal("")),

    last_name: z
      .string()
      .min(2, "El apellido debe tener al menos 2 caracteres")
      .max(50, "El apellido no puede exceder 50 caracteres")
      .or(z.literal("")),

    business_name: z
      .string()
      .min(2, "La razón social debe tener al menos 2 caracteres")
      .max(100, "La razón social no puede exceder 100 caracteres")
      .or(z.literal("")),

    person_type: personTypeSchema,

    document_type: documentTypeSchema.optional().nullable(),

    document_number: z
      .string()
      .optional()
      .nullable()
      .transform((val) => {
        if (!val) return val; // Si está vacío, devolver tal como está

        // Si es solo números y tiene 11 dígitos, formatear como CUIT
        if (/^\d{11}$/.test(val)) {
          return `${val.slice(0, 2)}-${val.slice(2, 10)}-${val.slice(10)}`;
        }

        return val; // Devolver tal como está si no es un CUIT de 11 dígitos
      })
      .refine(
        (val) => {
          if (!val) return true; // Opcional
          // Validar formato según tipo
          return dniRegex.test(val) || cuitRegex.test(val);
        },
        {
          message:
            "Formato de documento inválido (DNI: 8 dígitos, CUIT: XX-XXXXXXXX-X)",
        }
      ),

    phone: z
      .string()
      .optional()
      .nullable()
      .refine(
        (val) => {
          if (!val) return true; // Opcional
          const phoneRegex = /^\+?[\d\s\-()]{10,20}$/;
          return phoneRegex.test(val);
        },
        {
          message: "Formato de teléfono inválido",
        }
      ),

    email: z
      .string()
      .email("Email inválido")
      .optional()
      .nullable()
      .or(z.literal("")),

    address: z
      .string()
      .max(200, "La dirección no puede exceder 200 caracteres")
      .optional()
      .nullable(),

    is_special: z.boolean().default(false),

    commission_rate: z
      .number()
      .min(0, "La comisión no puede ser negativa")
      .max(100, "La comisión no puede exceder 100%")
      .default(0),

    commission_contact_name: z
      .string()
      .max(255, "El nombre del comisionista no puede exceder 255 caracteres")
      .optional()
      .nullable(),

    current_account_balance_ars: z.number().default(0),

    current_account_balance_usd: z.number().default(0),

    is_active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.person_type === "persona_fisica") {
        return (
          data.first_name &&
          data.first_name.length >= 2 &&
          data.last_name &&
          data.last_name.length >= 2
        );
      }
      if (data.person_type === "persona_juridica") {
        return data.business_name && data.business_name.length >= 2;
      }
      return true;
    },
    {
      message: "Complete los campos requeridos según el tipo de cliente",
      path: ["person_type"],
    }
  );

/**
 * Schema para crear un cliente
 */
export const createClientSchema = baseClientSchema;

/**
 * Schema para actualizar un cliente
 */
export const updateClientSchema = baseClientSchema;

/**
 * Schema para buscar clientes
 */
export const searchClientSchema = z.object({
  query: z
    .string()
    .min(2, "La búsqueda debe tener al menos 2 caracteres")
    .max(100, "La búsqueda no puede exceder 100 caracteres"),
});

/**
 * Tipos inferidos de los schemas
 */
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
export type SearchClientInput = z.infer<typeof searchClientSchema>;

/**
 * Helper para validar cliente antes de enviar a BD
 */
export function validateClient(data: unknown) {
  return createClientSchema.parse(data);
}

/**
 * Safe parse para validación sin throw
 */
export function safeValidateClient(data: unknown) {
  return createClientSchema.safeParse(data);
}
