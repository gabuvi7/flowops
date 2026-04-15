/**
 * Identificador de la organización por defecto (tenant único).
 * Debe coincidir con el UUID insertado en `scripts/20-multi-tenant-foundation.sql`.
 * Tras migración multi-tenant, cada usuario lleva `organization_id` en `public.users`.
 */
export const DEFAULT_ORGANIZATION_ID =
  "11111111-1111-1111-1111-111111111111" as const;
