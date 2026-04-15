import { z } from "zod";

/**
 * Schema de validación para materiales
 */

// Validación de unidades de medida
const unitSchema = z.enum(["kg", "ton", "unidad", "metro"], {
  errorMap: () => ({ message: "Unidad de medida inválida" }),
});

const numNoNegativo = (minMsg: string) =>
  z.number({ invalid_type_error: "Ingrese un número válido" }).min(0, minMsg);

const stockActualSchema = z
  .number({
    required_error: "Ingrese el stock actual",
    invalid_type_error: "Ingrese un número válido para el stock actual",
  })
  .min(0, "El stock no puede ser negativo");

const stockMinimoSchema = z
  .number({
    required_error: "Ingrese el stock mínimo",
    invalid_type_error: "Ingrese un número válido para el stock mínimo",
  })
  .min(0, "El stock mínimo no puede ser negativo");

/**
 * Schema base para material (sin validaciones complejas)
 */
const materialBaseSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .trim(),

  category: z
    .string()
    .min(2, "La categoría debe tener al menos 2 caracteres")
    .max(50, "La categoría no puede exceder 50 caracteres")
    .trim(),

  unit: unitSchema,

  current_stock: stockActualSchema,

  min_stock: stockMinimoSchema,

  avg_purchase_price_ars: numNoNegativo("El precio no puede ser negativo").default(
    0
  ),

  avg_purchase_price_usd: numNoNegativo("El precio no puede ser negativo").default(
    0
  ),

  current_sale_price_ars: numNoNegativo("El precio no puede ser negativo").default(
    0
  ),

  current_sale_price_usd: numNoNegativo("El precio no puede ser negativo").default(
    0
  ),

  margin_percentage: z
    .number({ invalid_type_error: "Ingrese un número válido" })
    .min(0, "El margen no puede ser negativo")
    .max(1000, "El margen es demasiado alto")
    .default(0),

  is_active: z.boolean().default(true),
});

/**
 * Schema para crear un material.
 * Los precios de compra y venta pueden quedar en 0 hasta definirlos con boletas o edición.
 */
export const createMaterialSchema = materialBaseSchema;

/**
 * Schema para actualizar un material (sin validaciones de precios requeridos)
 * Como las actualizaciones son parciales, no requerimos los precios
 */
export const updateMaterialSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .trim()
    .optional(),

  category: z
    .string()
    .min(2, "La categoría debe tener al menos 2 caracteres")
    .max(50, "La categoría no puede exceder 50 caracteres")
    .trim()
    .optional(),

  unit: unitSchema.optional(),

  current_stock: z.number().min(0, "El stock no puede ser negativo").optional(),

  min_stock: z
    .number()
    .min(0, "El stock mínimo no puede ser negativo")
    .optional(),

  avg_purchase_price_ars: z
    .number()
    .min(0, "El precio no puede ser negativo")
    .optional(),

  avg_purchase_price_usd: z
    .number()
    .min(0, "El precio no puede ser negativo")
    .optional(),

  current_sale_price_ars: z
    .number()
    .min(0, "El precio no puede ser negativo")
    .optional(),

  current_sale_price_usd: z
    .number()
    .min(0, "El precio no puede ser negativo")
    .optional(),

  margin_percentage: z
    .number()
    .min(0, "El margen no puede ser negativo")
    .max(1000, "El margen es demasiado alto")
    .optional(),

  is_active: z.boolean().optional(),
});

/**
 * Schema para actualizar solo el stock
 */
export const updateStockSchema = z.object({
  id: z.string().uuid("ID inválido"),
  newStock: z
    .number()
    .min(0, "El stock no puede ser negativo")
    .finite("El stock debe ser un número válido"),
});

/**
 * Tipos inferidos de los schemas
 */
export type CreateMaterialInput = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialInput = z.infer<typeof updateMaterialSchema>;
export type UpdateStockInput = z.infer<typeof updateStockSchema>;

/**
 * Helper para validar material antes de enviar a BD
 */
export function validateMaterial(data: unknown) {
  return createMaterialSchema.parse(data);
}

/**
 * Safe parse para validación sin throw
 */
export function safeValidateMaterial(data: unknown) {
  return createMaterialSchema.safeParse(data);
}

/**
 * Lee un número obligatorio desde FormData.
 * Vacío → `undefined` (Zod marca campo requerido). No numérico → `NaN`.
 * Evita que `Number("")` sea 0 y pase validación sin que el usuario ingrese stock.
 */
export function requiredNumberFromFormData(
  formData: FormData,
  key: string
): number | undefined {
  const raw = formData.get(key);
  if (raw === null || String(raw).trim() === "") return undefined;
  const n = Number(raw);
  return Number.isNaN(n) ? NaN : n;
}
