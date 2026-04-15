/**
 * Marca y posicionamiento del producto (FlowOps).
 * Centraliza textos públicos; el nombre comercial del tenant puede
 * ampliarse luego vía configuración multi-tenant.
 */
export const branding = {
  productName: "FlowOps",
  /** Tagline principal (inglés, alineado a stock → caja). */
  tagline: "From stock to cash — one system.",
  /** Elevator pitch corto. */
  positioningShort:
    "An all-in-one operations system for growing businesses.",
  /** Elevator pitch largo. */
  positioningLong:
    "FlowOps is a modern ERP for small and medium businesses to manage operations, inventory, and finances in one place.",
  /** Subtítulo en UI (español) para formularios y panel. */
  appSubtitleEs: "Operaciones, inventario y finanzas en un solo lugar.",
  /** Placeholder de email genérico en desarrollo / demos. */
  emailPlaceholder: "usuario@tuempresa.com",
  /** Email sugerido para primer setup local (sin imponer dominio). */
  defaultAdminEmailPlaceholder: "admin@tuempresa.com",
} as const;

export type Branding = typeof branding;
