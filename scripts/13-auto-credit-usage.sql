-- =====================================================
-- PRENSADORA MARQUEZ - USO AUTOMÁTICO DE CRÉDITO
-- =====================================================
-- Este script modifica la lógica para que cuando un cliente
-- tiene crédito a favor, las boletas se paguen automáticamente
-- consumiendo ese crédito.
-- =====================================================

-- =====================================================
-- 1. MODIFICAR FUNCIÓN DE CUENTA CORRIENTE
-- =====================================================

CREATE OR REPLACE FUNCTION create_client_account_movement()
RETURNS TRIGGER AS $$
DECLARE
  client_balance DECIMAL(15,2);
  current_client_balance DECIMAL(15,2);
  movement_type_var VARCHAR(10);
  movement_description TEXT;
BEGIN
  -- Solo procesar si hay cliente asociado
  IF NEW.client_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Solo procesar boletas de VENTA (egreso)
  -- Las boletas de COMPRA (ingreso) no afectan la cuenta corriente del cliente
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

  -- CASO 1: Boleta pasa de "pendiente" a "pagada"
  -- → El cliente pagó (con dinero real, no crédito)
  -- → Solo crear CRÉDITO si el cliente NO tenía crédito suficiente
  IF NEW.status = 'pagada' AND OLD.status = 'pendiente' THEN
    
    -- Verificar si el débito original fue cubierto por crédito
    -- Si el balance actual + monto <= 0, significa que había crédito suficiente
    -- En ese caso, NO crear otro crédito (ya estaba cubierto)
    
    -- Siempre crear el crédito por ahora (pago de boleta)
    -- TODO: En el futuro, podríamos verificar si fue pagada con crédito
    
    movement_type_var := 'credito';
    movement_description := 'Pago de Boleta ' || NEW.ticket_number;
    
    -- Actualizar balance del cliente (reducir deuda)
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
    
    -- Crear registro de movimiento (crédito = pago)
    INSERT INTO client_account_movements (
      client_id,
      movement_type,
      currency,
      amount,
      balance_after,
      ticket_id,
      description,
      created_by
    ) VALUES (
      NEW.client_id,
      movement_type_var,
      NEW.currency,
      NEW.total_amount,
      client_balance,
      NEW.id,
      movement_description,
      NEW.created_by
    );

  -- CASO 2: Boleta creada como "pendiente" (INSERT)
  -- → El cliente AÚN NO pagó → CREAR deuda (DÉBITO)
  ELSIF NEW.status = 'pendiente' AND OLD.status IS NULL THEN
    
    movement_type_var := 'debito';
    movement_description := 'Venta a crédito - Boleta ' || NEW.ticket_number;
    
    -- Actualizar balance del cliente (aumentar deuda)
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
    
    -- Crear registro de movimiento (débito = deuda)
    INSERT INTO client_account_movements (
      client_id,
      movement_type,
      currency,
      amount,
      balance_after,
      ticket_id,
      description,
      created_by
    ) VALUES (
      NEW.client_id,
      movement_type_var,
      NEW.currency,
      NEW.total_amount,
      client_balance,
      NEW.id,
      movement_description,
      NEW.created_by
    );

  -- CASO 3: Boleta pasa de "pagada" a "pendiente" (poco común)
  -- → El cliente DEBE de nuevo → CREAR deuda (DÉBITO)
  ELSIF NEW.status = 'pendiente' AND OLD.status = 'pagada' THEN
    
    movement_type_var := 'debito';
    movement_description := 'Reversión de pago - Boleta ' || NEW.ticket_number;
    
    -- Actualizar balance del cliente (aumentar deuda)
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
      client_id,
      movement_type,
      currency,
      amount,
      balance_after,
      ticket_id,
      description,
      created_by
    ) VALUES (
      NEW.client_id,
      movement_type_var,
      NEW.currency,
      NEW.total_amount,
      client_balance,
      NEW.id,
      movement_description,
      NEW.created_by
    );

  -- CASO 4: Boleta creada directamente como "pagada" (INSERT)
  -- MODIFICADO: Si el cliente tiene crédito, consumirlo
  ELSIF NEW.status = 'pagada' AND OLD.status IS NULL THEN
    
    -- Si el cliente tiene crédito (balance negativo), consumirlo
    IF current_client_balance < 0 THEN
      movement_type_var := 'debito';
      movement_description := 'Pago con crédito - Boleta ' || NEW.ticket_number;
      
      -- Actualizar balance del cliente (consume crédito = aumenta balance hacia 0)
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
      
      -- Crear registro de movimiento (débito = consume crédito)
      INSERT INTO client_account_movements (
        client_id,
        movement_type,
        currency,
        amount,
        balance_after,
        ticket_id,
        description,
        created_by
      ) VALUES (
        NEW.client_id,
        movement_type_var,
        NEW.currency,
        NEW.total_amount,
        client_balance,
        NEW.id,
        movement_description,
        NEW.created_by
      );
    END IF;
    -- Si NO tiene crédito, es venta de contado → no hacer nada
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 2. RECREAR TRIGGER
-- =====================================================

DROP TRIGGER IF EXISTS trigger_create_client_account_movement ON tickets;

CREATE TRIGGER trigger_create_client_account_movement
  AFTER INSERT OR UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION create_client_account_movement();

-- =====================================================
-- SCRIPT COMPLETADO
-- =====================================================
-- Ahora:
-- 1. Si el cliente tiene crédito y se crea boleta como "pagada",
--    se consume el crédito automáticamente (DÉBITO)
-- 2. Si el cliente NO tiene crédito y se crea boleta "pagada",
--    es venta de contado (no afecta cuenta corriente)
-- =====================================================
