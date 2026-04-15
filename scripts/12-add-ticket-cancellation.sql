-- Migración: Agregar campos de auditoría para cancelación de boletas
-- Fecha: 2026-01-30
-- Descripción: Agrega campos para rastrear quién canceló una boleta y por qué

-- 1. Agregar columnas de auditoría de cancelación a la tabla tickets
ALTER TABLE tickets
ADD COLUMN IF NOT EXISTS cancelled_reason TEXT,
ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES users(id),
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- 2. Agregar comentarios para documentar las columnas
COMMENT ON COLUMN tickets.cancelled_reason IS 'Motivo de la cancelación de la boleta (mínimo 10 caracteres)';
COMMENT ON COLUMN tickets.cancelled_by IS 'Usuario que canceló la boleta';
COMMENT ON COLUMN tickets.cancelled_at IS 'Fecha y hora de cancelación de la boleta';

-- 3. Actualizar el trigger para manejar cancelaciones desde cualquier estado
-- Este trigger maneja la lógica de cuenta corriente y caja cuando se cancela una boleta

CREATE OR REPLACE FUNCTION handle_ticket_cancellation()
RETURNS TRIGGER AS $$
DECLARE
  movement_type_var TEXT;
  movement_description TEXT;
  cash_movement_type TEXT;
  cash_movement_description TEXT;
  client_balance DECIMAL(15,2);
BEGIN
  -- Solo procesar si el nuevo estado es "cancelada"
  IF NEW.status = 'cancelada' THEN
    
    -- Caso 1: Cancelar desde "pendiente" (ya se había creado un débito)
    IF OLD.status = 'pendiente' AND NEW.ticket_type = 'egreso' AND NEW.client_id IS NOT NULL THEN
      -- Reversar el débito con un crédito en cuenta corriente
      movement_type_var := 'credito';
      movement_description := 'Cancelación de ' || NEW.ticket_number || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo especificado');
      
      -- Calcular balance después del movimiento
      SELECT COALESCE(SUM(
        CASE 
          WHEN movement_type = 'debito' THEN amount
          WHEN movement_type = 'credito' THEN -amount
        END
      ), 0) INTO client_balance
      FROM client_account_movements
      WHERE client_id = NEW.client_id
        AND currency = NEW.currency;
      
      -- Aplicar este movimiento al balance
      client_balance := client_balance - NEW.total_amount;
      
      INSERT INTO client_account_movements (
        client_id,
        ticket_id,
        movement_type,
        currency,
        amount,
        balance_after,
        description,
        created_by
      ) VALUES (
        NEW.client_id,
        NEW.id,
        movement_type_var,
        NEW.currency,
        NEW.total_amount,
        client_balance,
        movement_description,
        NEW.cancelled_by
      );
    END IF;
    
    -- Caso 2: Cancelar desde "pagada" (ya se había pagado)
    IF OLD.status = 'pagada' THEN
      
      -- 2a. Reversar en cuenta corriente (si tiene cliente)
      IF NEW.ticket_type = 'egreso' AND NEW.client_id IS NOT NULL THEN
        -- La boleta pagada había creado un crédito, ahora creamos un débito para revertir
        movement_type_var := 'debito';
        movement_description := 'Reversión por cancelación de ' || NEW.ticket_number || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo especificado');
        
        -- Calcular balance después del movimiento
        SELECT COALESCE(SUM(
          CASE 
            WHEN movement_type = 'debito' THEN amount
            WHEN movement_type = 'credito' THEN -amount
          END
        ), 0) INTO client_balance
        FROM client_account_movements
        WHERE client_id = NEW.client_id
          AND currency = NEW.currency;
        
        -- Aplicar este movimiento al balance
        client_balance := client_balance + NEW.total_amount;
        
        INSERT INTO client_account_movements (
          client_id,
          ticket_id,
          movement_type,
          currency,
          amount,
          balance_after,
          description,
          created_by
        ) VALUES (
          NEW.client_id,
          NEW.id,
          movement_type_var,
          NEW.currency,
          NEW.total_amount,
          client_balance,
          movement_description,
          NEW.cancelled_by
        );
      END IF;
      
      -- 2b. Reversar en caja
      -- Si era venta (egreso), se había registrado ingreso a caja → crear egreso de reversión
      -- Si era compra (ingreso), se había registrado egreso de caja → crear ingreso de reversión
      IF NEW.ticket_type = 'egreso' THEN
        cash_movement_type := 'egreso';
        cash_movement_description := 'Reversión venta cancelada - ' || NEW.ticket_number;
      ELSE
        cash_movement_type := 'ingreso';
        cash_movement_description := 'Reversión compra cancelada - ' || NEW.ticket_number;
      END IF;
      
      INSERT INTO cash_movements (
        movement_type,
        amount,
        currency,
        category,
        description,
        ticket_id,
        created_by
      ) VALUES (
        cash_movement_type,
        NEW.total_amount,
        NEW.currency,
        'ajuste',
        cash_movement_description || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo'),
        NEW.id,
        NEW.cancelled_by
      );
    END IF;
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Crear el trigger para cancelaciones
DROP TRIGGER IF EXISTS on_ticket_cancelled ON tickets;

CREATE TRIGGER on_ticket_cancelled
  AFTER UPDATE OF status ON tickets
  FOR EACH ROW
  WHEN (NEW.status = 'cancelada')
  EXECUTE FUNCTION handle_ticket_cancellation();

-- 5. Comentario en el trigger
COMMENT ON TRIGGER on_ticket_cancelled ON tickets IS 
'Trigger que maneja las reversiones de cuenta corriente y caja cuando se cancela una boleta';

-- 6. Verificación
DO $$
BEGIN
  -- Verificar que las columnas existen
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'tickets' AND column_name = 'cancelled_reason'
  ) THEN
    RAISE EXCEPTION 'La columna cancelled_reason no fue creada correctamente';
  END IF;
  
  -- Verificar que el trigger existe
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'on_ticket_cancelled'
  ) THEN
    RAISE EXCEPTION 'El trigger on_ticket_cancelled no fue creado correctamente';
  END IF;
  
  RAISE NOTICE '✅ Migración completada exitosamente';
  RAISE NOTICE '✅ Columnas de auditoría agregadas: cancelled_reason, cancelled_by, cancelled_at';
  RAISE NOTICE '✅ Trigger de cancelación creado: on_ticket_cancelled';
END $$;
