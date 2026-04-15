-- =====================================================
-- PRENSADORA MARQUEZ — Reset caja + clientes (demo / QA)
-- =====================================================
-- Vacía movimientos de caja, cuenta corriente, boletas e ítems,
-- y elimina todos los clientes. No borra usuarios, materiales ni
-- configuración (system_settings).
--
-- Ejecutar en Supabase: SQL Editor → New query → pegar → Run.
-- Requiere rol con permisos sobre las tablas (postgres en dashboard).
--
-- ADVERTENCIA: Destructivo. No usar en producción sin backup.
-- =====================================================

BEGIN;

-- Orden respetando FKs (ver scripts/01-create-tables.sql, 08-*.sql)
DELETE FROM client_account_movements;
DELETE FROM cash_movements;
DELETE FROM ticket_items;
DELETE FROM tickets;
DELETE FROM clients;

COMMIT;

-- Secuencias (si existen en tu proyecto; ignorar si falla)
ALTER SEQUENCE IF EXISTS tickets_egreso_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS tickets_ingreso_seq RESTART WITH 1;

-- Resumen
SELECT 'client_account_movements' AS tabla, COUNT(*)::bigint AS registros FROM client_account_movements
UNION ALL SELECT 'cash_movements', COUNT(*) FROM cash_movements
UNION ALL SELECT 'ticket_items', COUNT(*) FROM ticket_items
UNION ALL SELECT 'tickets', COUNT(*) FROM tickets
UNION ALL SELECT 'clients', COUNT(*) FROM clients;
