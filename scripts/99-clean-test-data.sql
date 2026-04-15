-- =====================================================
-- PRENSADORA MARQUEZ - LIMPIAR DATOS DE PRUEBA
-- =====================================================
-- Este script elimina TODOS los datos de las tablas
-- transaccionales, manteniendo la estructura y usuarios.
-- =====================================================
-- ADVERTENCIA: Esto borrará TODOS los datos de prueba.
-- NO ejecutar en producción sin backup.
-- =====================================================

-- Desactivar triggers temporalmente para evitar errores
-- (los triggers intentan crear movimientos al borrar)

-- 1. Primero borrar movimientos de cuenta corriente
DELETE FROM client_account_movements;

-- 2. Borrar movimientos de caja
DELETE FROM cash_movements;

-- 3. Borrar items de boletas
DELETE FROM ticket_items;

-- 4. Borrar boletas
DELETE FROM tickets;

-- 5. Resetear balances de clientes
UPDATE clients SET 
  current_account_balance_ars = 0,
  current_account_balance_usd = 0;

-- 6. (Opcional) Borrar clientes - Descomenta si querés
-- DELETE FROM clients;

-- 7. Resetear secuencias de números de boleta
-- Esto hace que la próxima boleta sea EGR000001 e ING00000001
ALTER SEQUENCE IF EXISTS tickets_egreso_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS tickets_ingreso_seq RESTART WITH 1;

-- Verificar que todo esté limpio
SELECT 'client_account_movements' as tabla, COUNT(*) as registros FROM client_account_movements
UNION ALL
SELECT 'cash_movements', COUNT(*) FROM cash_movements
UNION ALL
SELECT 'ticket_items', COUNT(*) FROM ticket_items
UNION ALL
SELECT 'tickets', COUNT(*) FROM tickets;

-- Mostrar clientes con sus balances reseteados
SELECT 
  COALESCE(business_name, first_name || ' ' || last_name) as cliente,
  current_account_balance_ars as balance_ars,
  current_account_balance_usd as balance_usd
FROM clients
WHERE is_active = true;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
