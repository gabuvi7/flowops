# Multi-tenant (FlowOps)

Este proyecto aísla datos por **organización** (`organization_id` en tablas de negocio y en `public.users`).

## Qué incluye la migración

Ejecutá en Supabase (SQL Editor) el archivo:

`scripts/20-multi-tenant-foundation.sql`

**Antes:** respaldo de la base. **Después:** regenerá tipos si usás `supabase gen types`, o mantené `types/database.ts` alineado a mano.

La migración:

1. Crea `public.organizations` y la organización por defecto con id fijo  
   `11111111-1111-1111-1111-111111111111` (slug `default`).
2. Añade `organization_id` a: `users`, `clients`, `materials`, `tickets`,  
   `cash_movements`, `system_settings`, `client_account_movements`.
3. Rellena y marca `NOT NULL` en filas existentes (todo queda en la org default).
4. Sustituye la unicidad global de `tickets.ticket_number` por  
   **único por organización** `(organization_id, ticket_number)`.
5. Ajusta `system_settings` a clave única por org: `(organization_id, setting_key)`.
6. Actualiza `generate_ticket_number(ticket_type, p_organization_id default null)`  
   y `create_ticket_with_items` para numerar boletas por organización.
7. Añade triggers `BEFORE INSERT` para completar `organization_id` cuando no venga en el payload (p. ej. triggers de cuenta corriente).
8. Reemplaza políticas RLS para que cada usuario solo vea filas de su `organization_id`  
   (boletas: insert/update solo **Administrador** y **Operador**, como antes a nivel rol).
9. Define funciones `SECURITY DEFINER` `current_user_organization_id()`,  
   `current_user_is_admin()` y `current_user_is_admin_or_operator()` para evitar recursión en RLS al leer `public.users`.

## Código de aplicación

- `lib/tenant.ts` — constante `DEFAULT_ORGANIZATION_ID` (debe coincidir con el SQL).
- Setup inicial (`app/api/auth/setup/route.ts`) asigna el admin a la org default.
- Invitaciones (`app/api/users/create/route.ts`) copian `organization_id` del administrador que invita.

## Próximos pasos (producto)

- UI para crear organizaciones y asignar usuarios (signup SaaS).
- Registro con slug / subdominio y `organization_id` en JWT (`app_metadata`) si querés evitar joins en cada request.
- Migración de datos al crear una segunda organización (export/import por tenant).

## Orden sugerido en entornos nuevos

1. Scripts base ya aplicados en tu proyecto (tablas + RLS históricos + RPC).
2. `20-multi-tenant-foundation.sql`
3. Seeds opcionales (`03-seed-data.sql`): si insertás `users` desde SQL, incluí `organization_id`  
   o usá la misma UUID default que arriba.
