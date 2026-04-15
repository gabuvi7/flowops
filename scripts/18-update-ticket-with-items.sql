-- Prensadora Marquez
-- Función RPC para actualizar boletas con items de forma atómica.
-- Solo permite editar boletas en estado "pendiente".
-- Revierte stock y cuenta corriente de los items/datos anteriores,
-- luego aplica los nuevos valores. Todo dentro de una transacción.

CREATE OR REPLACE FUNCTION update_ticket_with_items(
  p_ticket_id UUID,
  p_client_id UUID DEFAULT NULL,
  p_currency VARCHAR DEFAULT 'ARS',
  p_subtotal DECIMAL DEFAULT 0,
  p_discount_percentage DECIMAL DEFAULT 0,
  p_discount_amount DECIMAL DEFAULT 0,
  p_total_amount DECIMAL DEFAULT 0,
  p_notes TEXT DEFAULT NULL,
  p_updated_by UUID DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::JSONB
)
RETURNS UUID AS $$
DECLARE
  v_old_ticket RECORD;
  v_old_item RECORD;
  v_item JSONB;
  v_client_balance DECIMAL(15,2);
BEGIN
  -- 1. Obtener ticket actual y validar estado
  SELECT * INTO v_old_ticket FROM tickets WHERE id = p_ticket_id;

  IF v_old_ticket IS NULL THEN
    RAISE EXCEPTION 'Boleta no encontrada';
  END IF;

  IF v_old_ticket.status != 'pendiente' THEN
    RAISE EXCEPTION 'Solo se pueden editar boletas en estado pendiente';
  END IF;

  -- 2. Reversar stock de items anteriores
  -- Los triggers de INSERT no cubren DELETE/UPDATE, así que revertimos manualmente
  FOR v_old_item IN SELECT * FROM ticket_items WHERE ticket_id = p_ticket_id
  LOOP
    IF v_old_ticket.ticket_type = 'ingreso' THEN
      UPDATE materials
      SET current_stock = current_stock - v_old_item.quantity,
          updated_at = NOW()
      WHERE id = v_old_item.material_id;
    ELSE
      UPDATE materials
      SET current_stock = current_stock + v_old_item.quantity,
          updated_at = NOW()
      WHERE id = v_old_item.material_id;
    END IF;
  END LOOP;

  -- 3. Reversar cuenta corriente del cliente anterior (solo egresos pendientes con cliente)
  -- Al crear la boleta pendiente de egreso, se creó un débito en la cuenta del cliente.
  -- Necesitamos revertirlo antes de aplicar los nuevos valores.
  IF v_old_ticket.ticket_type = 'egreso' AND v_old_ticket.client_id IS NOT NULL THEN
    IF v_old_ticket.currency = 'ARS' THEN
      UPDATE clients
      SET current_account_balance_ars = current_account_balance_ars - v_old_ticket.total_amount
      WHERE id = v_old_ticket.client_id
      RETURNING current_account_balance_ars INTO v_client_balance;
    ELSE
      UPDATE clients
      SET current_account_balance_usd = current_account_balance_usd - v_old_ticket.total_amount
      WHERE id = v_old_ticket.client_id
      RETURNING current_account_balance_usd INTO v_client_balance;
    END IF;

    INSERT INTO client_account_movements (
      client_id, ticket_id, movement_type, currency, amount, balance_after, description, created_by
    ) VALUES (
      v_old_ticket.client_id, p_ticket_id, 'credito', v_old_ticket.currency,
      v_old_ticket.total_amount, v_client_balance,
      'Ajuste por modificación de ' || v_old_ticket.ticket_number,
      p_updated_by
    );
  END IF;

  -- 4. Eliminar items anteriores (no dispara triggers de stock)
  DELETE FROM ticket_items WHERE ticket_id = p_ticket_id;

  -- 5. Actualizar ticket (ticket_type, ticket_number y status NO cambian)
  UPDATE tickets SET
    client_id = p_client_id,
    currency = p_currency,
    subtotal = p_subtotal,
    discount_percentage = p_discount_percentage,
    discount_amount = p_discount_amount,
    total_amount = p_total_amount,
    notes = p_notes,
    updated_at = NOW()
  WHERE id = p_ticket_id;

  -- 6. Insertar nuevos items (triggers de stock se disparan automáticamente)
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO ticket_items (
      ticket_id, material_id, quantity, unit_price, discount_percentage, line_total
    ) VALUES (
      p_ticket_id,
      (v_item->>'material_id')::UUID,
      (v_item->>'quantity')::DECIMAL,
      (v_item->>'unit_price')::DECIMAL,
      COALESCE((v_item->>'discount_percentage')::DECIMAL, 0),
      (v_item->>'line_total')::DECIMAL
    );
  END LOOP;

  -- 7. Crear nuevo débito en cuenta corriente (si aplica)
  -- Solo para egresos pendientes con cliente
  IF v_old_ticket.ticket_type = 'egreso' AND p_client_id IS NOT NULL THEN
    IF p_currency = 'ARS' THEN
      UPDATE clients
      SET current_account_balance_ars = current_account_balance_ars + p_total_amount
      WHERE id = p_client_id
      RETURNING current_account_balance_ars INTO v_client_balance;
    ELSE
      UPDATE clients
      SET current_account_balance_usd = current_account_balance_usd + p_total_amount
      WHERE id = p_client_id
      RETURNING current_account_balance_usd INTO v_client_balance;
    END IF;

    INSERT INTO client_account_movements (
      client_id, ticket_id, movement_type, currency, amount, balance_after, description, created_by
    ) VALUES (
      p_client_id, p_ticket_id, 'debito', p_currency,
      p_total_amount, v_client_balance,
      'Venta a crédito (modificada) - Boleta ' || v_old_ticket.ticket_number,
      p_updated_by
    );
  END IF;

  RETURN p_ticket_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
