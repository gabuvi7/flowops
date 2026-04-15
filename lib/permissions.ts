/**
 * Sistema de Control de Acceso Basado en Roles (RBAC)
 * Define permisos para cada rol del sistema
 */

import type { Database } from "@/types/database";

export type UserRole = Database["public"]["Tables"]["users"]["Row"]["role"];

export type Permission =
  // Dashboard y Visualización
  | "view:dashboard"
  | "view:dashboard:financials" // Ver caja, balances, montos
  | "view:dashboard:sensitive" // Ver comisiones, márgenes, precios de compra

  // Clientes
  | "view:clients"
  | "create:clients"
  | "update:clients"
  | "delete:clients"
  | "view:clients:financials" // Ver saldos de cuenta corriente, comisiones
  | "view:clients:account" // Ver cuenta corriente detallada
  | "manage:clients:payments" // Registrar pagos de clientes

  // Materiales
  | "view:materials"
  | "create:materials"
  | "update:materials"
  | "delete:materials"
  | "view:materials:prices" // Ver precios de compra
  | "view:materials:margins" // Ver márgenes de ganancia

  // Tickets/Boletas
  | "view:tickets"
  | "create:tickets"
  | "update:tickets"
  | "delete:tickets"
  | "view:tickets:financials" // Ver totales, descuentos

  // Movimientos de Caja
  | "view:cash"
  | "create:cash"
  | "update:cash"
  | "delete:cash"
  | "view:cash:balances" // Ver saldos de caja

  // Reportes
  | "view:reports"
  | "view:reports:financials" // Ver reportes financieros completos
  | "export:reports"

  // Gestión de Usuarios
  | "view:users"
  | "create:users"
  | "update:users"
  | "delete:users"

  // Configuración del Sistema
  | "view:settings"
  | "update:settings";

/**
 * Definición de permisos por rol
 */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  /**
   * ADMINISTRADOR
   * Acceso completo a todas las funcionalidades del sistema
   */
  Administrador: [
    // Dashboard
    "view:dashboard",
    "view:dashboard:financials",
    "view:dashboard:sensitive",

    // Clientes
    "view:clients",
    "create:clients",
    "update:clients",
    "delete:clients",
    "view:clients:financials",
    "view:clients:account",
    "manage:clients:payments",

    // Materiales
    "view:materials",
    "create:materials",
    "update:materials",
    "delete:materials",
    "view:materials:prices",
    "view:materials:margins",

    // Tickets
    "view:tickets",
    "create:tickets",
    "update:tickets",
    "delete:tickets",
    "view:tickets:financials",

    // Caja
    "view:cash",
    "create:cash",
    "update:cash",
    "delete:cash",
    "view:cash:balances",

    // Reportes
    "view:reports",
    "view:reports:financials",
    "export:reports",

    // Usuarios
    "view:users",
    "create:users",
    "update:users",
    "delete:users",

    // Configuración
    "view:settings",
    "update:settings",
  ],

  /**
   * OPERADOR
   * Puede realizar operaciones diarias pero no ver información financiera sensible
   * ni gestionar usuarios
   */
  Operador: [
    // Dashboard
    "view:dashboard",
    "view:dashboard:financials",

    // Clientes
    "view:clients",
    "create:clients",
    "update:clients",
    "view:clients:financials",
    "view:clients:account",
    "manage:clients:payments",

    // Materiales
    "view:materials",
    "create:materials",
    "update:materials",
    "view:materials:prices", // Necesita ver precios para operar

    // Tickets
    "view:tickets",
    "create:tickets",
    "update:tickets",
    "view:tickets:financials",

    // Caja
    "view:cash",
    "create:cash",
    "view:cash:balances",

    // Reportes
    "view:reports",
    "view:reports:financials",
  ],

  /**
   * CONSULTOR
   * Solo lectura de información básica - Sin acceso a información financiera sensible
   */
  Consultor: [
    // Dashboard (sin información financiera)
    "view:dashboard",

    // Clientes (solo lectura básica, sin financials)
    "view:clients",

    // Materiales (solo lectura básica, sin precios ni márgenes)
    "view:materials",

    // Tickets (solo lectura básica, sin totales)
    "view:tickets",

    // Reportes (solo lectura básica)
    "view:reports",
  ],
};

/**
 * Verifica si un rol tiene un permiso específico
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Verifica si un rol tiene alguno de los permisos especificados
 */
export function hasAnyPermission(
  role: UserRole,
  permissions: Permission[]
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

/**
 * Verifica si un rol tiene todos los permisos especificados
 */
export function hasAllPermissions(
  role: UserRole,
  permissions: Permission[]
): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

/**
 * Obtiene todos los permisos de un rol
 */
export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

/**
 * Verifica si un rol puede realizar acciones de escritura en un recurso
 */
export function canWrite(role: UserRole, resource: string): boolean {
  const writePermissions: Permission[] = [
    `create:${resource}` as Permission,
    `update:${resource}` as Permission,
    `delete:${resource}` as Permission,
  ];
  return hasAnyPermission(role, writePermissions);
}

/**
 * Verifica si un rol puede solo leer un recurso
 */
export function isReadOnly(role: UserRole, resource: string): boolean {
  return (
    hasPermission(role, `view:${resource}` as Permission) &&
    !canWrite(role, resource)
  );
}

/**
 * Información descriptiva de cada rol
 */
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  Administrador:
    "Acceso completo al sistema. Puede gestionar usuarios, ver toda la información financiera y modificar configuraciones.",
  Operador:
    "Puede realizar operaciones diarias como crear boletas, gestionar clientes y materiales. Ve información financiera operativa.",
  Consultor:
    "Solo lectura. Puede ver información básica de clientes, materiales y boletas sin acceso a datos financieros sensibles.",
};
