-- =====================================================
-- PRENSADORA MARQUEZ - CORRECCIÓN DE TRIGGERS
-- =====================================================
-- Este script separa la lógica en dos triggers:
-- 1. BEFORE INSERT: modifica el status si hay crédito
-- 2. AFTER INSERT/UPDATE: crea movimientos de cuenta corriente
-- =====================================================

-- =====================================================
-- 1. AGREGAR CAMPO SI NO EXISTE
-- =====================================================

ALTER TABLE tickets ADD COLUMN IF NOT EXISTS paid_with_credit BOOLEAN DEFAULT FALSE;

-- =====================================================
-- 2. TRIGGER BEFORE - Solo modifica el status
-- =====================================================

CREATE OR REPLACE FUNCTION check_client_credit_before_insert()
RETURNS TRIGGER AS $$
DECLARE
  current_client_balance DECIMAL(15,2);
  credit_available DECIMAL(15,2);
BEGIN
  -- Solo procesar boletas de VENTA (egreso) con cliente
  IF NEW.client_id IS NULL OR NEW.ticket_type != 'egreso' THEN
    RETURN NEW;
  END IF;

  -- Solo procesar si viene como "pendiente"
  IF NEW.status != 'pendiente' THEN
    RETURN NEW;
  END IF;

  -- Obtener balance actual del cliente
  IF NEW.currency = 'ARS' THEN
    SELECT current_account_balance_ars INTO current_client_balance
    FROM clients WHERE id = NEW.client_id;
  ELSE
    SELECT current_account_balance_usd INTO current_client_balance
    FROM clients WHERE id = NEW.client_id;
  END IF;

  -- Calcular crédito disponible (balance negativo = crédito)
  credit_available := CASE WHEN current_client_balance < 0 THEN ABS(current_client_balance) ELSE 0 END;

  -- Si hay crédito suficiente, cambiar a pagada
  IF credit_available >= NEW.total_amount THEN
    NEW.status := 'pagada';
    NEW.paid_with_credit := TRUE;
    NEW.payment_date := NOW();
  ELSE
    NEW.paid_with_credit := FALSE;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger BEFORE INSERT
DROP TRIGGER IF EXISTS trigger_check_client_credit ON tickets;
CREATE TRIGGER trigger_check_client_credit
  BEFORE INSERT ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION check_client_credit_before_insert();

-- =====================================================
-- 3. TRIGGER AFTER - Crea movimientos de cuenta corriente
-- =====================================================

CREATE OR REPLACE FUNCTION create_client_account_movement()
RETURNS TRIGGER AS $$
DECLARE
  client_balance DECIMAL(15,2);
  movement_type_var VARCHAR(10);
  movement_description TEXT;
BEGIN
  -- Solo procesar si hay cliente asociado
  IF NEW.client_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Solo procesar boletas de VENTA (egreso)
  IF NEW.ticket_type != 'egreso' THEN
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 1: INSERT - Boleta creada como "pendiente"
  -- =====================================================
  IF TG_OP = 'INSERT' AND NEW.status = 'pendiente' THEN
    
    movement_type_var := 'debito';
    movement_description := 'Venta a crédito - Boleta ' || NEW.ticket_number;
    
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
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 2: INSERT - Boleta creada como "pagada"
  -- =====================================================
  IF TG_OP = 'INSERT' AND NEW.status = 'pagada' THEN
    
    -- Si fue pagada con crédito, consumir el crédito
    -- Usar COALESCE para manejar NULL
    IF COALESCE(NEW.paid_with_credit, FALSE) = TRUE THEN
      movement_type_var := 'debito';
      movement_description := 'Pago con crédito - Boleta ' || NEW.ticket_number;
      
      -- Consumir crédito (aumentar balance hacia 0)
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
    END IF;
    -- Si NO fue pagada con crédito (venta de contado), no hacer nada en cuenta corriente
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 3: UPDATE - Boleta pasa de "pendiente" a "pagada"
  -- =====================================================
  IF TG_OP = 'UPDATE' AND NEW.status = 'pagada' AND OLD.status = 'pendiente' THEN
    
    -- Solo crear crédito si NO fue pagada con crédito originalmente
    IF OLD.paid_with_credit = FALSE OR OLD.paid_with_credit IS NULL THEN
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
    END IF;
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 4: UPDATE - Boleta pasa de "pagada" a "pendiente"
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
    
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recrear trigger AFTER INSERT/UPDATE
DROP TRIGGER IF EXISTS trigger_create_client_account_movement ON tickets;
CREATE TRIGGER trigger_create_client_account_movement
  AFTER INSERT OR UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION create_client_account_movement();

-- =====================================================
-- RESUMEN DE TRIGGERS
-- =====================================================
-- 
-- 1. trigger_check_client_credit (BEFORE INSERT)
--    - Verifica si el cliente tiene crédito suficiente
--    - Si hay crédito >= monto, cambia status a "pagada" y paid_with_credit=TRUE
--
-- 2. trigger_create_client_account_movement (AFTER INSERT/UPDATE)
--    - Crea movimientos de cuenta corriente según el status
--    - INSERT pendiente → DÉBITO (cliente debe)
--    - INSERT pagada con crédito → DÉBITO (consume crédito)
--    - INSERT pagada sin crédito → nada (venta contado)
--    - UPDATE pendiente→pagada → CRÉDITO (cliente paga)
--    - UPDATE pagada→pendiente → DÉBITO (reversión)
--
-- =====================================================
