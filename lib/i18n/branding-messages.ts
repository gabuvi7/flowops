/**
 * Textos de marca por locale. Mantener las mismas claves en `es` y `en`
 * (TypeScript exige `brandingEn` alineado con `brandingEs`).
 */
export const brandingEs = {
  productName: "FlowOps",
  tagline: "Del stock a la caja, en un solo sistema.",
  positioningShort:
    "Operaciones, inventario y finanzas unificados para tu negocio.",
  positioningLong:
    "FlowOps es un ERP moderno para pequeñas y medianas empresas: gestioná operaciones, stock y finanzas en un mismo flujo.",
  appSubtitle: "Operaciones, inventario y finanzas en un solo lugar.",
  emailPlaceholder: "usuario@tuempresa.com",
  defaultAdminEmailPlaceholder: "admin@tuempresa.com",
} as const;

export type BrandingCopy = { [K in keyof typeof brandingEs]: string };

export const brandingEn: BrandingCopy = {
  productName: "FlowOps",
  tagline: "From stock to cash — one system.",
  positioningShort: "An all-in-one operations system for growing businesses.",
  positioningLong:
    "FlowOps is a modern ERP for small and medium businesses to manage operations, inventory, and finances in one place.",
  appSubtitle: "Operations, inventory, and finances in one place.",
  emailPlaceholder: "user@yourcompany.com",
  defaultAdminEmailPlaceholder: "admin@yourcompany.com",
};

export const brandingByLocale = {
  es: brandingEs,
  en: brandingEn,
} as const;

export type BrandingLocale = keyof typeof brandingByLocale;
