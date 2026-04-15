-- =====================================================
-- PRENSADORA MARQUEZ - LÓGICA DE CRÉDITO SIMPLIFICADA
-- =====================================================
-- Este script usa un enfoque más simple y robusto:
-- - Un solo trigger AFTER que maneja todo
-- - No depende del campo paid_with_credit
-- - Verifica el balance del cliente en tiempo real
-- =====================================================

-- Eliminar triggers anteriores
DROP TRIGGER IF EXISTS trigger_check_client_credit ON tickets;
DROP TRIGGER IF EXISTS trigger_create_client_account_movement ON tickets;

-- Asegurar que la columna existe
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS paid_with_credit BOOLEAN DEFAULT FALSE;

-- =====================================================
-- FUNCIÓN ÚNICA PARA CUENTA CORRIENTE
-- =====================================================

CREATE OR REPLACE FUNCTION create_client_account_movement()
RETURNS TRIGGER AS $$
DECLARE
  client_balance DECIMAL(15,2);
  balance_before DECIMAL(15,2);
  movement_type_var VARCHAR(10);
  movement_description TEXT;
  has_credit BOOLEAN;
BEGIN
  -- Solo procesar si hay cliente asociado
  IF NEW.client_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Solo procesar boletas de VENTA (egreso)
  IF NEW.ticket_type != 'egreso' THEN
    RETURN NEW;
  END IF;

  -- Obtener balance ACTUAL del cliente (ANTES de este movimiento)
  IF NEW.currency = 'ARS' THEN
    SELECT current_account_balance_ars INTO balance_before
    FROM clients WHERE id = NEW.client_id;
  ELSE
    SELECT current_account_balance_usd INTO balance_before
    FROM clients WHERE id = NEW.client_id;
  END IF;

  -- Balance negativo = cliente tiene crédito
  has_credit := COALESCE(balance_before, 0) < 0;

  -- =====================================================
  -- CASO 1: INSERT con cualquier status
  -- =====================================================
  IF TG_OP = 'INSERT' THEN
    
    -- Siempre crear DÉBITO para ventas con cliente
    -- (El cliente compra → aumenta su deuda o consume su crédito)
    movement_type_var := 'debito';
    
    IF has_credit THEN
      movement_description := 'Pago con crédito - Boleta ' || NEW.ticket_number;
      -- Marcar que fue pagada con crédito
      UPDATE tickets SET paid_with_credit = TRUE WHERE id = NEW.id;
    ELSE
      IF NEW.status = 'pendiente' THEN
        movement_description := 'Venta a crédito - Boleta ' || NEW.ticket_number;
      ELSE
        movement_description := 'Venta de contado - Boleta ' || NEW.ticket_number;
      END IF;
    END IF;
    
    -- Actualizar balance del cliente (aumentar deuda / consumir crédito)
    IF NEW.currency = 'ARS' THEN
      UPDATE clients 
      SET current_account_balance_ars = current_account_balance_ars + NEW.total_amount
      WHERE id = NEW.client_id
      RETURNING current_account_balance_ars INTO client_balance;
    ELSE
      UPDATE clients 
      SET current_account_balance_usd = current_account_balance_usd + NEW.total_amount
      WHERE id = NEW.client_id
      RETURNING current_account_balance_usd INTO client_balance;
    END IF;
    
    -- Crear registro de movimiento
    INSERT INTO client_account_movements (
      client_id, movement_type, currency, amount, balance_after, ticket_id, description, created_by
    ) VALUES (
      NEW.client_id, movement_type_var, NEW.currency, NEW.total_amount, client_balance, NEW.id, movement_description, NEW.created_by
    );
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 2: UPDATE - Boleta pasa de "pendiente" a "pagada"
  -- =====================================================
  IF TG_OP = 'UPDATE' AND NEW.status = 'pagada' AND OLD.status = 'pendiente' THEN
    
    -- Si fue pagada con crédito originalmente, no hacer nada
    -- (El débito ya consumió el crédito cuando se creó)
    IF COALESCE(OLD.paid_with_credit, FALSE) = TRUE THEN
      RETURN NEW;
    END IF;
    
    -- Si NO fue pagada con crédito, el cliente está pagando ahora
    movement_type_var := 'credito';
    movement_description := 'Pago de Boleta ' || NEW.ticket_number;
    
    -- Reducir deuda del cliente
    IF NEW.currency = 'ARS' THEN
      UPDATE clients 
      SET current_account_balance_ars = current_account_balance_ars - NEW.total_amount
      WHERE id = NEW.client_id
      RETURNING current_account_balance_ars INTO client_balance;
    ELSE
      UPDATE clients 
      SET current_account_balance_usd = current_account_balance_usd - NEW.total_amount
      WHERE id = NEW.client_id
      RETURNING current_account_balance_usd INTO client_balance;
    END IF;
    
    -- Crear registro de movimiento
    INSERT INTO client_account_movements (
      client_id, movement_type, currency, amount, balance_after, ticket_id, description, created_by
    ) VALUES (
      NEW.client_id, movement_type_var, NEW.currency, NEW.total_amount, client_balance, NEW.id, movement_description, NEW.created_by
    );
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 3: UPDATE - Boleta pasa de "pagada" a "pendiente"
  -- =====================================================
  IF TG_OP = 'UPDATE' AND NEW.status = 'pendiente' AND OLD.status = 'pagada' THEN
    
    movement_type_var := 'debito';
    movement_description := 'Reversión de pago - Boleta ' || NEW.ticket_number;
    
    -- Aumentar deuda del cliente
    IF NEW.currency = 'ARS' THEN
      UPDATE clients 
      SET current_account_balance_ars = current_account_balance_ars + NEW.total_amount
      WHERE id = NEW.client_id
      RETURNING current_account_balance_ars INTO client_balance;
    ELSE
      UPDATE clients 
      SET current_account_balance_usd = current_account_balance_usd + NEW.total_amount
      WHERE id = NEW.client_id
      RETURNING current_account_balance_usd INTO client_balance;
    END IF;
    
    -- Crear registro de movimiento
    INSERT INTO client_account_movements (
      client_id, movement_type, currency, amount, balance_after, ticket_id, description, created_by
    ) VALUES (
      NEW.client_id, movement_type_var, NEW.currency, NEW.total_amount, client_balance, NEW.id, movement_description, NEW.created_by
    );
    
    -- Quitar marca de crédito
    UPDATE tickets SET paid_with_credit = FALSE WHERE id = NEW.id;
    
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger AFTER INSERT/UPDATE
CREATE TRIGGER trigger_create_client_account_movement
  AFTER INSERT OR UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION create_client_account_movement();

-- =====================================================
-- CORRECCIÓN MANUAL PARA BOLETAS EXISTENTES
-- =====================================================
-- Este bloque corrige las boletas que se crearon sin movimiento

DO $$
DECLARE
  t RECORD;
  client_bal DECIMAL(15,2);
BEGIN
  -- Buscar boletas de egreso sin movimiento de cuenta corriente
  FOR t IN 
    SELECT tk.* 
    FROM tickets tk
    LEFT JOIN client_account_movements cam ON cam.ticket_id = tk.id
    WHERE tk.ticket_type = 'egreso' 
      AND tk.client_id IS NOT NULL
      AND cam.id IS NULL
  LOOP
    RAISE NOTICE 'Corrigiendo boleta %', t.ticket_number;
    
    -- Actualizar balance del cliente
    IF t.currency = 'ARS' THEN
      UPDATE clients 
      SET current_account_balance_ars = current_account_balance_ars + t.total_amount
      WHERE id = t.client_id
      RETURNING current_account_balance_ars INTO client_bal;
    ELSE
      UPDATE clients 
      SET current_account_balance_usd = current_account_balance_usd + t.total_amount
      WHERE id = t.client_id
      RETURNING current_account_balance_usd INTO client_bal;
    END IF;
    
    -- Crear movimiento
    INSERT INTO client_account_movements (
      client_id, movement_type, currency, amount, balance_after, ticket_id, description, created_by
    ) VALUES (
      t.client_id, 
      'debito', 
      t.currency, 
      t.total_amount, 
      client_bal, 
      t.id, 
      CASE WHEN t.status = 'pagada' THEN 'Pago con crédito - Boleta ' ELSE 'Venta a crédito - Boleta ' END || t.ticket_number,
      t.created_by
    );
    
    -- Marcar como pagada con crédito si aplica
    IF t.status = 'pagada' THEN
      UPDATE tickets SET paid_with_credit = TRUE WHERE id = t.id;
    END IF;
    
  END LOOP;
END $$;

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

SELECT 
  'Boletas sin movimiento:' as check_type,
  COUNT(*) as count
FROM tickets t
LEFT JOIN client_account_movements cam ON cam.ticket_id = t.id
WHERE t.ticket_type = 'egreso' 
  AND t.client_id IS NOT NULL
  AND cam.id IS NULL;

-- =====================================================
-- NOTAS
-- =====================================================
-- 
-- LÓGICA SIMPLIFICADA:
-- 1. Toda venta con cliente genera un DÉBITO (aumenta deuda/consume crédito)
-- 2. Si el cliente tenía crédito, se marca paid_with_credit=TRUE
-- 3. Si marcan como "pagada" una boleta pendiente SIN crédito, genera CRÉDITO
-- 4. Si marcan como "pagada" una boleta CON crédito, no hace nada (ya pagada)
--
-- FLUJO CORRECTO:
-- 1. Cliente tiene -$150,000 (crédito)
-- 2. Venta $30,000 → DÉBITO → Balance: -$120,000
-- 3. La boleta queda como "pagada" (si había crédito) o "pendiente" (si no)
-- 4. Si estaba pendiente y se paga → CRÉDITO → Balance disminuye
-- =====================================================
