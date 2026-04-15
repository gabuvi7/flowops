-- Prensadora Marquez
-- Migración: Lógica de comisiones para clientes especiales
-- Fecha: 2026-04-03
-- Descripción:
--   1. Agrega campo commission_contact_name a clients (persona que cobra la comisión)
--   2. Agrega campo commission_amount a tickets (monto de comisión calculado)
--   3. Modifica trigger de pago para generar movimiento de caja por comisión
--   4. Modifica trigger de cancelación para revertir comisión

-- ============================================================
-- 1. Nuevas columnas
-- ============================================================

ALTER TABLE clients
ADD COLUMN IF NOT EXISTS commission_contact_name VARCHAR(255);

COMMENT ON COLUMN clients.commission_contact_name
  IS 'Nombre de la persona externa que cobra la comisión';

ALTER TABLE tickets
ADD COLUMN IF NOT EXISTS commission_amount DECIMAL(15,2) DEFAULT 0;

COMMENT ON COLUMN tickets.commission_amount
  IS 'Monto de comisión calculado al momento del pago (solo egresos con cliente especial)';

-- ============================================================
-- 2. Trigger de pago: generar movimiento de comisión
-- ============================================================
-- Se reemplaza create_cash_movement_on_payment para que, además del
-- movimiento principal, cree un egreso de caja por comisión cuando
-- el ticket es de tipo egreso y el cliente es especial.

CREATE OR REPLACE FUNCTION create_cash_movement_on_payment()
RETURNS TRIGGER AS $$
DECLARE
  v_client RECORD;
  v_commission DECIMAL(15,2);
  v_contact_name TEXT;
BEGIN
  IF (TG_OP = 'UPDATE' AND OLD.status != 'pagada' AND NEW.status = 'pagada') OR
     (TG_OP = 'INSERT' AND NEW.status = 'pagada') THEN

    -- Movimiento principal (comportamiento existente, sin cambios)
    INSERT INTO cash_movements (
      movement_type, category, currency, amount, description, ticket_id, created_by
    ) VALUES (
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

    -- Comisión: solo para egresos (ventas) con cliente especial
    IF NEW.ticket_type = 'egreso' AND NEW.client_id IS NOT NULL THEN
      SELECT is_special, commission_rate, commission_contact_name
        INTO v_client
        FROM clients
       WHERE id = NEW.client_id;

      IF v_client.is_special AND COALESCE(v_client.commission_rate, 0) > 0 THEN
        v_commission := ROUND(NEW.total_amount * v_client.commission_rate / 100, 2);
        v_contact_name := COALESCE(v_client.commission_contact_name, 'Comisionista');

        -- Guardar el monto de comisión en la boleta
        UPDATE tickets
           SET commission_amount = v_commission
         WHERE id = NEW.id;

        -- Crear egreso de caja por la comisión
        INSERT INTO cash_movements (
          movement_type, category, currency, amount, description, ticket_id, created_by
        ) VALUES (
          'egreso',
          'Comisiones',
          NEW.currency,
          v_commission,
          'Comisión ' || v_client.commission_rate || '% - ' || v_contact_name || ' - Boleta ' || NEW.ticket_number,
          NEW.id,
          NEW.created_by
        );
      END IF;
    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 3. Trigger de cancelación: revertir comisión
-- ============================================================
-- Se reemplaza handle_ticket_cancellation para que, cuando se cancele
-- una boleta pagada que generó comisión, se cree un ingreso de caja
-- que revierta esa comisión.

CREATE OR REPLACE FUNCTION handle_ticket_cancellation()
RETURNS TRIGGER AS $$
DECLARE
  movement_type_var TEXT;
  movement_description TEXT;
  cash_movement_type TEXT;
  cash_movement_description TEXT;
  client_balance DECIMAL(15,2);
BEGIN
  IF NEW.status = 'cancelada' THEN

    -- === Caso 1: Cancelar desde "pendiente" ===
    IF OLD.status = 'pendiente' AND NEW.ticket_type = 'egreso' AND NEW.client_id IS NOT NULL THEN
      movement_type_var := 'credito';
      movement_description := 'Cancelación de ' || NEW.ticket_number || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo especificado');

      SELECT COALESCE(SUM(
        CASE
          WHEN movement_type = 'debito' THEN amount
          WHEN movement_type = 'credito' THEN -amount
        END
      ), 0) INTO client_balance
      FROM client_account_movements
      WHERE client_id = NEW.client_id AND currency = NEW.currency;

      client_balance := client_balance - NEW.total_amount;

      INSERT INTO client_account_movements (
        client_id, ticket_id, movement_type, currency, amount, balance_after, description, created_by
      ) VALUES (
        NEW.client_id, NEW.id, movement_type_var, NEW.currency,
        NEW.total_amount, client_balance, movement_description, NEW.cancelled_by
      );
    END IF;

    -- === Caso 2: Cancelar desde "pagada" ===
    IF OLD.status = 'pagada' THEN

      -- 2a. Reversar cuenta corriente
      IF NEW.ticket_type = 'egreso' AND NEW.client_id IS NOT NULL THEN
        movement_type_var := 'debito';
        movement_description := 'Reversión por cancelación de ' || NEW.ticket_number || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo especificado');

        SELECT COALESCE(SUM(
          CASE
            WHEN movement_type = 'debito' THEN amount
            WHEN movement_type = 'credito' THEN -amount
          END
        ), 0) INTO client_balance
        FROM client_account_movements
        WHERE client_id = NEW.client_id AND currency = NEW.currency;

        client_balance := client_balance + NEW.total_amount;

        INSERT INTO client_account_movements (
          client_id, ticket_id, movement_type, currency, amount, balance_after, description, created_by
        ) VALUES (
          NEW.client_id, NEW.id, movement_type_var, NEW.currency,
          NEW.total_amount, client_balance, movement_description, NEW.cancelled_by
        );
      END IF;

      -- 2b. Reversar movimiento principal de caja
      IF NEW.ticket_type = 'egreso' THEN
        cash_movement_type := 'egreso';
        cash_movement_description := 'Reversión venta cancelada - ' || NEW.ticket_number;
      ELSE
        cash_movement_type := 'ingreso';
        cash_movement_description := 'Reversión compra cancelada - ' || NEW.ticket_number;
      END IF;

      INSERT INTO cash_movements (
        movement_type, amount, currency, category, description, ticket_id, created_by
      ) VALUES (
        cash_movement_type, NEW.total_amount, NEW.currency, 'ajuste',
        cash_movement_description || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo'),
        NEW.id, NEW.cancelled_by
      );

      -- 2c. Reversar comisión (si existió)
      IF COALESCE(NEW.commission_amount, 0) > 0 THEN
        INSERT INTO cash_movements (
          movement_type, amount, currency, category, description, ticket_id, created_by
        ) VALUES (
          'ingreso',
          NEW.commission_amount,
          NEW.currency,
          'Comisiones',
          'Reversión comisión por cancelación - ' || NEW.ticket_number || ' - ' || COALESCE(NEW.cancelled_reason, 'Sin motivo'),
          NEW.id,
          NEW.cancelled_by
        );

        -- Limpiar el monto de comisión de la boleta
        -- (Se hace via NEW ya que estamos en AFTER trigger, usamos UPDATE directo)
        UPDATE tickets SET commission_amount = 0 WHERE id = NEW.id;
      END IF;

    END IF;

  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 4. Verificación
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'commission_contact_name'
  ) THEN
    RAISE EXCEPTION 'La columna commission_contact_name no fue creada';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tickets' AND column_name = 'commission_amount'
  ) THEN
    RAISE EXCEPTION 'La columna commission_amount no fue creada';
  END IF;

  RAISE NOTICE '✅ Migración 19 completada: Lógica de comisiones activa';
  RAISE NOTICE '  - clients.commission_contact_name agregado';
  RAISE NOTICE '  - tickets.commission_amount agregado';
  RAISE NOTICE '  - Trigger de pago actualizado con lógica de comisiones';
  RAISE NOTICE '  - Trigger de cancelación actualizado con reversión de comisiones';
END $$;
