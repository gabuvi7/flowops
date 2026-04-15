-- =====================================================
-- SCRIPT DE CORRECCIÓN: CUENTA CORRIENTE Y CAJA
-- =====================================================
-- Fecha: 2025-10-10
-- Descripción: Corrige la lógica de débitos/créditos en cuenta corriente
--              y mejora el trigger de caja para incluir INSERT
-- =====================================================

-- =====================================================
-- PARTE 1: CUENTA CORRIENTE (CORREGIDA)
-- =====================================================

-- Eliminar trigger existente
DROP TRIGGER IF EXISTS trigger_create_client_account_movement ON tickets;

-- Recrear función con lógica corregida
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
  -- Las boletas de COMPRA (ingreso) no afectan la cuenta corriente del cliente
  IF NEW.ticket_type != 'egreso' THEN
    RETURN NEW;
  END IF;

  -- CASO 1: Boleta pasa de "pendiente" a "pagada"
  -- → El cliente YA pagó → ELIMINAR deuda (CRÉDITO)
  IF NEW.status = 'pagada' AND OLD.status = 'pendiente' THEN
    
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
  -- → El cliente YA pagó al crear → NO crear deuda → NO hacer nada
  ELSIF NEW.status = 'pagada' AND OLD.status IS NULL THEN
    -- No crear movimiento, el cliente pagó de contado
    RETURN NEW;
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recrear trigger
CREATE TRIGGER trigger_create_client_account_movement
    AFTER INSERT OR UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION create_client_account_movement();

-- =====================================================
-- PARTE 2: CAJA (MEJORADA)
-- =====================================================

-- Eliminar triggers existentes
DROP TRIGGER IF EXISTS create_cash_movement_on_ticket_payment ON tickets;
DROP TRIGGER IF EXISTS create_cash_movement_on_ticket_insert ON tickets;

-- Recrear función con soporte para INSERT
CREATE OR REPLACE FUNCTION create_cash_movement_on_payment()
RETURNS TRIGGER AS $$
BEGIN
    -- CASO 1: UPDATE - Boleta cambia de "pendiente" a "pagada" (pago posterior)
    -- CASO 2: INSERT - Boleta se crea directamente como "pagada" (pago de contado)
    IF (TG_OP = 'UPDATE' AND OLD.status != 'pagada' AND NEW.status = 'pagada') OR
       (TG_OP = 'INSERT' AND NEW.status = 'pagada') THEN
        
        INSERT INTO cash_movements (
            movement_type,
            category,
            currency,
            amount,
            description,
            ticket_id,
            created_by
        ) VALUES (
            -- Si es COMPRA (ingreso) → SALE dinero de caja (egreso)
            -- Si es VENTA (egreso) → ENTRA dinero a caja (ingreso)
            CASE WHEN NEW.ticket_type = 'ingreso' THEN 'egreso' ELSE 'ingreso' END,
            CASE WHEN NEW.ticket_type = 'ingreso' THEN 'Compra de materiales' ELSE 'Venta de materiales' END,
            NEW.currency,
            NEW.total_amount,
            CASE 
                WHEN TG_OP = 'INSERT' THEN 'Pago de contado - Boleta ' || NEW.ticket_number
                ELSE 'Movimiento automático por boleta ' || NEW.ticket_number
            END,
            NEW.id,
            NEW.created_by
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recrear trigger (ahora para INSERT y UPDATE)
CREATE TRIGGER create_cash_movement_on_ticket_payment
    AFTER INSERT OR UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION create_cash_movement_on_payment();

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Verificar que los triggers se crearon correctamente
SELECT 
    tgname AS trigger_name,
    tgrelid::regclass AS table_name,
    proname AS function_name
FROM pg_trigger
JOIN pg_proc ON pg_trigger.tgfoid = pg_proc.oid
WHERE tgname IN (
    'trigger_create_client_account_movement',
    'create_cash_movement_on_ticket_payment'
)
ORDER BY table_name, trigger_name;

-- Mensaje de éxito
DO $$
BEGIN
    RAISE NOTICE '✅ Scripts ejecutados correctamente!';
    RAISE NOTICE '✅ Función de Cuenta Corriente actualizada';
    RAISE NOTICE '✅ Función de Caja actualizada';
    RAISE NOTICE '✅ Triggers recreados';
    RAISE NOTICE '';
    RAISE NOTICE '📋 Próximos pasos:';
    RAISE NOTICE '1. Verificar que los triggers aparecen en la tabla de arriba';
    RAISE NOTICE '2. Probar creando una boleta de venta pendiente';
    RAISE NOTICE '3. Verificar que se crea el movimiento de cuenta corriente (débito)';
    RAISE NOTICE '4. Marcar la boleta como pagada';
    RAISE NOTICE '5. Verificar que se crean ambos movimientos (crédito + ingreso caja)';
END $$;

