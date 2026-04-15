-- Prensadora Marquez
-- Función RPC para crear boletas con items de forma atómica.
-- Al ejecutarse dentro de una función PostgreSQL, todo es una transacción:
-- si cualquier paso falla, se hace rollback automático.
--
-- Después de aplicar esta migración, actualizar el cliente para usar:
--   supabase.rpc('create_ticket_with_items', { ... })
-- en vez de múltiples inserts separados.

CREATE OR REPLACE FUNCTION create_ticket_with_items(
  p_ticket_type VARCHAR,
  p_client_id UUID DEFAULT NULL,
  p_currency VARCHAR DEFAULT 'ARS',
  p_subtotal DECIMAL DEFAULT 0,
  p_discount_percentage DECIMAL DEFAULT 0,
  p_discount_amount DECIMAL DEFAULT 0,
  p_total_amount DECIMAL DEFAULT 0,
  p_status VARCHAR DEFAULT 'pendiente',
  p_payment_date TIMESTAMPTZ DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::JSONB
)
RETURNS UUID AS $$
DECLARE
  v_ticket_number VARCHAR;
  v_ticket_id UUID;
  v_item JSONB;
BEGIN
  -- 1. Generar número de boleta (reutiliza la función existente)
  v_ticket_number := generate_ticket_number(p_ticket_type);

  -- 2. Insertar la boleta
  INSERT INTO tickets (
    ticket_number, ticket_type, client_id, currency,
    subtotal, discount_percentage, discount_amount, total_amount,
    status, payment_date, notes, created_by
  ) VALUES (
    v_ticket_number, p_ticket_type, p_client_id, p_currency,
    p_subtotal, p_discount_percentage, p_discount_amount, p_total_amount,
    p_status, p_payment_date, p_notes, p_created_by
  )
  RETURNING id INTO v_ticket_id;

  -- 3. Insertar los items
  -- El JSONB esperado es un array de objetos:
  -- [{ "material_id": "uuid", "quantity": 10, "unit_price": 100, "discount_percentage": 0, "line_total": 1000 }]
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO ticket_items (
      ticket_id, material_id, quantity, unit_price, discount_percentage, line_total
    ) VALUES (
      v_ticket_id,
      (v_item->>'material_id')::UUID,
      (v_item->>'quantity')::DECIMAL,
      (v_item->>'unit_price')::DECIMAL,
      COALESCE((v_item->>'discount_percentage')::DECIMAL, 0),
      (v_item->>'line_total')::DECIMAL
    );
  END LOOP;

  -- Los triggers existentes se disparan automáticamente:
  -- - update_stock_on_ticket_item_insert (actualiza stock por cada item)
  -- - update_avg_price_on_purchase (actualiza precio promedio)
  -- - create_cash_movement_on_ticket_payment (crea movimiento de caja si status = 'pagada')
  --
  -- Si cualquier trigger o insert falla, toda la transacción hace rollback.

  RETURN v_ticket_id;
END;
$$ LANGUAGE plpgsql;
