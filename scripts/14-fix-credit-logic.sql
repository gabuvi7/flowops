-- =====================================================
-- PRENSADORA MARQUEZ - CORRECCIÓN LÓGICA DE CRÉDITO
-- =====================================================
-- Este script corrige la lógica de cuenta corriente para
-- manejar correctamente el crédito del cliente.
--
-- REGLAS:
-- 1. Si el cliente tiene crédito suficiente → boleta se crea como PAGADA
-- 2. El DÉBITO consume el crédito
-- 3. NO se debe poder marcar como PAGADA si el crédito ya lo cubrió
-- =====================================================

-- =====================================================
-- 1. AGREGAR CAMPO PARA RASTREAR SI FUE PAGADA CON CRÉDITO
-- =====================================================

-- Agregar columna para saber si la boleta fue cubierta con crédito
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS paid_with_credit BOOLEAN DEFAULT FALSE;

COMMENT ON COLUMN tickets.paid_with_credit IS 'Indica si la boleta fue pagada usando crédito del cliente (no genera movimiento de pago)';

-- =====================================================
-- 2. NUEVA FUNCIÓN DE CUENTA CORRIENTE
-- =====================================================

CREATE OR REPLACE FUNCTION create_client_account_movement()
RETURNS TRIGGER AS $$
DECLARE
  client_balance DECIMAL(15,2);
  current_client_balance DECIMAL(15,2);
  movement_type_var VARCHAR(10);
  movement_description TEXT;
  credit_available DECIMAL(15,2);
BEGIN
  -- Solo procesar si hay cliente asociado
  IF NEW.client_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Solo procesar boletas de VENTA (egreso)
  IF NEW.ticket_type != 'egreso' THEN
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

  -- =====================================================
  -- CASO 1: INSERT - Boleta creada como "pendiente"
  -- =====================================================
  IF TG_OP = 'INSERT' AND NEW.status = 'pendiente' THEN
    
    -- Si hay crédito suficiente, FORZAR a que sea PAGADA
    IF credit_available >= NEW.total_amount THEN
      -- Cambiar status a pagada y marcar que fue pagada con crédito
      NEW.status := 'pagada';
      NEW.paid_with_credit := TRUE;
      NEW.payment_date := NOW();
      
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
      
    ELSE
      -- No hay crédito suficiente, crear como pendiente normal
      movement_type_var := 'debito';
      movement_description := 'Venta a crédito - Boleta ' || NEW.ticket_number;
      NEW.paid_with_credit := FALSE;
      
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
    END IF;
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 2: INSERT - Boleta creada directamente como "pagada"
  -- =====================================================
  IF TG_OP = 'INSERT' AND NEW.status = 'pagada' THEN
    
    -- Si hay crédito, consumirlo
    IF credit_available > 0 THEN
      NEW.paid_with_credit := TRUE;
      movement_type_var := 'debito';
      movement_description := 'Pago con crédito - Boleta ' || NEW.ticket_number;
      
      -- Consumir crédito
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
    ELSE
      -- Venta de contado sin crédito, no afecta cuenta corriente
      NEW.paid_with_credit := FALSE;
    END IF;
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 3: UPDATE - Boleta pasa de "pendiente" a "pagada"
  -- =====================================================
  IF TG_OP = 'UPDATE' AND NEW.status = 'pagada' AND OLD.status = 'pendiente' THEN
    
    -- IMPORTANTE: Si la boleta fue creada con crédito parcial o sin crédito,
    -- ahora el cliente está pagando la deuda real
    
    -- Solo crear movimiento si NO fue pagada con crédito originalmente
    -- (Si paid_with_credit es TRUE, el crédito ya lo cubrió)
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
    -- Si paid_with_credit es TRUE, no hacer nada (ya estaba pagada con crédito)
    
    RETURN NEW;
  END IF;

  -- =====================================================
  -- CASO 4: UPDATE - Boleta pasa de "pagada" a "pendiente" (reversión)
  -- =====================================================
  IF TG_OP = 'UPDATE' AND NEW.status = 'pendiente' AND OLD.status = 'pagada' THEN
    
    movement_type_var := 'debito';
    movement_description := 'Reversión de pago - Boleta ' || NEW.ticket_number;
    NEW.paid_with_credit := FALSE;
    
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

-- =====================================================
-- 3. RECREAR TRIGGER
-- =====================================================

DROP TRIGGER IF EXISTS trigger_create_client_account_movement ON tickets;

CREATE TRIGGER trigger_create_client_account_movement
  BEFORE INSERT OR UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION create_client_account_movement();

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================
-- 
-- CAMBIO CLAVE: El trigger ahora es BEFORE (no AFTER)
-- Esto permite modificar el registro ANTES de que se guarde.
--
-- FLUJO CORRECTO:
-- 1. Cliente tiene crédito -$150,000
-- 2. Se intenta crear boleta PENDIENTE $30,000
-- 3. Trigger detecta crédito suficiente → cambia a PAGADA
-- 4. Se crea DÉBITO → Balance: -$120,000
-- 5. La boleta queda como PAGADA con paid_with_credit=TRUE
-- 6. No hay botón "Marcar Pagada" porque ya está pagada
--
-- Si no hay crédito suficiente:
-- 1. Se crea boleta PENDIENTE
-- 2. Se crea DÉBITO → cliente queda debiendo
-- 3. Cuando el cliente paga, se marca PAGADA
-- 4. Se crea CRÉDITO → cliente salda deuda
-- =====================================================
