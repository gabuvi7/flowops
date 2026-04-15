/**
 * Punto de entrada central para todas las validaciones con Zod
 *
 * Uso:
 * ```typescript
 * import { clientSchemas, materialSchemas } from "@/lib/validations";
 *
 * // Validar datos
 * const validatedData = clientSchemas.create.parse(formData);
 * ```
 */

// Importar schemas de clientes
import {
  createClientSchema,
  updateClientSchema,
  searchClientSchema,
  validateClient,
  safeValidateClient,
  type CreateClientInput,
  type UpdateClientInput,
  type SearchClientInput,
} from "./client.schema";

// Importar schemas de materiales
import {
  createMaterialSchema,
  updateMaterialSchema,
  updateStockSchema,
  validateMaterial,
  safeValidateMaterial,
  requiredNumberFromFormData,
  type CreateMaterialInput,
  type UpdateMaterialInput,
  type UpdateStockInput,
} from "./material.schema";

// Importar schemas de boletas
import {
  ticketItemSchema,
  createTicketSchema,
  createTicketWithItemsSchema,
  updateTicketSchema,
  updateTicketWithItemsSchema,
  updateTicketStatusSchema,
  cancelTicketSchema,
  validateTicket,
  safeValidateTicket,
  type TicketItemInput,
  type CreateTicketInput,
  type CreateTicketWithItemsInput,
  type UpdateTicketInput,
  type UpdateTicketWithItemsInput,
  type UpdateTicketStatusInput,
  type CancelTicketInput,
} from "./ticket.schema";

// Importar schemas de movimientos de caja
import {
  createCashMovementSchema,
  getCashBalanceSchema,
  getMovementsByPeriodSchema,
  getCashStatsSchema,
  validateCashMovement,
  safeValidateCashMovement,
  type CreateCashMovementInput,
  type GetCashBalanceInput,
  type GetMovementsByPeriodInput,
  type GetCashStatsInput,
} from "./cash-movement.schema";

// Exportar todo
export {
  // Schemas de clientes
  createClientSchema,
  updateClientSchema,
  searchClientSchema,
  validateClient,
  safeValidateClient,
  type CreateClientInput,
  type UpdateClientInput,
  type SearchClientInput,

  // Schemas de materiales
  createMaterialSchema,
  updateMaterialSchema,
  updateStockSchema,
  validateMaterial,
  safeValidateMaterial,
  requiredNumberFromFormData,
  type CreateMaterialInput,
  type UpdateMaterialInput,
  type UpdateStockInput,

  // Schemas de boletas
  ticketItemSchema,
  createTicketSchema,
  createTicketWithItemsSchema,
  updateTicketSchema,
  updateTicketWithItemsSchema,
  updateTicketStatusSchema,
  cancelTicketSchema,
  validateTicket,
  safeValidateTicket,
  type TicketItemInput,
  type CreateTicketInput,
  type CreateTicketWithItemsInput,
  type UpdateTicketInput,
  type UpdateTicketWithItemsInput,
  type UpdateTicketStatusInput,
  type CancelTicketInput,

  // Schemas de movimientos de caja
  createCashMovementSchema,
  getCashBalanceSchema,
  getMovementsByPeriodSchema,
  getCashStatsSchema,
  validateCashMovement,
  safeValidateCashMovement,
  type CreateCashMovementInput,
  type GetCashBalanceInput,
  type GetMovementsByPeriodInput,
  type GetCashStatsInput,
};

/**
 * Schemas organizados por recurso para fácil acceso
 */
export const schemas = {
  client: {
    create: createClientSchema,
    update: updateClientSchema,
    search: searchClientSchema,
  },
  material: {
    create: createMaterialSchema,
    update: updateMaterialSchema,
    updateStock: updateStockSchema,
  },
  ticket: {
    item: ticketItemSchema,
    create: createTicketSchema,
    createWithItems: createTicketWithItemsSchema,
    update: updateTicketSchema,
    updateWithItems: updateTicketWithItemsSchema,
    updateStatus: updateTicketStatusSchema,
    cancel: cancelTicketSchema,
  },
  cashMovement: {
    create: createCashMovementSchema,
    getBalance: getCashBalanceSchema,
    getByPeriod: getMovementsByPeriodSchema,
    getStats: getCashStatsSchema,
  },
} as const;
