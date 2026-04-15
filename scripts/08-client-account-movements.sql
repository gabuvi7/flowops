-- =====================================================
-- PRENSADORA MARQUEZ - CUENTA CORRIENTE DE CLIENTES
-- =====================================================
-- Este script crea la tabla de movimientos de cuenta corriente
-- y los triggers para registrar movimientos automáticos
-- =====================================================

-- =====================================================
-- 1. TABLA DE MOVIMIENTOS DE CUENTA CORRIENTE
-- =====================================================

CREATE TABLE IF NOT EXISTS client_account_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Relación con cliente
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  
  -- Tipo de movimiento
  movement_type VARCHAR(10) NOT NULL CHECK (movement_type IN ('debito', 'credito')),
  
  -- Moneda y monto
  currency VARCHAR(3) NOT NULL CHECK (currency IN ('ARS', 'USD')),
  amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
  
  -- Balance después del movimiento
  balance_after DECIMAL(15,2) NOT NULL,
  
  -- Referencia (opcional)
  ticket_id UUID REFERENCES tickets(id) ON DELETE SET NULL,
  
  -- Descripción del movimiento
  description TEXT NOT NULL,
  
  -- Notas adicionales (opcional)
  notes TEXT,
  
  -- Auditoría
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Índices para mejorar rendimiento
  CONSTRAINT client_account_movements_client_id_idx 
    CHECK (client_id IS NOT NULL)
);

-- Crear índices para consultas rápidas
CREATE INDEX IF NOT EXISTS idx_client_account_movements_client_id 
  ON client_account_movements(client_id);

CREATE INDEX IF NOT EXISTS idx_client_account_movements_created_at 
  ON client_account_movements(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_client_account_movements_ticket_id 
  ON client_account_movements(ticket_id);

CREATE INDEX IF NOT EXISTS idx_client_account_movements_currency 
  ON client_account_movements(currency);

-- =====================================================
-- 2. FUNCIÓN PARA CREAR MOVIMIENTO DE CUENTA CORRIENTE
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

-- =====================================================
-- 3. TRIGGER PARA MOVIMIENTOS AUTOMÁTICOS
-- =====================================================

DROP TRIGGER IF EXISTS trigger_create_client_account_movement ON tickets;

CREATE TRIGGER trigger_create_client_account_movement
  AFTER INSERT OR UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION create_client_account_movement();

-- =====================================================
-- 4. FUNCIÓN PARA REGISTRAR PAGO MANUAL
-- =====================================================

CREATE OR REPLACE FUNCTION register_client_payment(
  p_client_id UUID,
  p_currency VARCHAR(3),
  p_amount DECIMAL(15,2),
  p_description TEXT,
  p_notes TEXT DEFAULT NULL,
  p_created_by UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  new_balance DECIMAL(15,2);
  movement_id UUID;
BEGIN
  -- Validar monto positivo
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'El monto debe ser mayor a 0';
  END IF;
  
  -- Actualizar balance del cliente (reducir deuda)
  IF p_currency = 'ARS' THEN
    UPDATE clients 
    SET current_account_balance_ars = current_account_balance_ars - p_amount
    WHERE id = p_client_id
    RETURNING current_account_balance_ars INTO new_balance;
  ELSE
    UPDATE clients 
    SET current_account_balance_usd = current_account_balance_usd - p_amount
    WHERE id = p_client_id
    RETURNING current_account_balance_usd INTO new_balance;
  END IF;
  
  -- Verificar que el cliente existe
  IF new_balance IS NULL THEN
    RAISE EXCEPTION 'Cliente no encontrado';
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
    notes,
    created_by
  ) VALUES (
    p_client_id,
    'credito',
    p_currency,
    p_amount,
    new_balance,
    NULL,
    p_description,
    p_notes,
    p_created_by
  ) RETURNING id INTO movement_id;
  
  RETURN movement_id;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 5. RLS (Row Level Security) POLICIES
-- =====================================================

ALTER TABLE client_account_movements ENABLE ROW LEVEL SECURITY;

-- Helper function para obtener el rol del usuario
-- (Ya debería existir de scripts anteriores)
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN COALESCE(
    (auth.jwt() -> 'user_metadata' ->> 'role'),
    (SELECT role FROM users WHERE id = auth.uid())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policy: SELECT - Admin y Operador pueden ver, Consultor NO
DROP POLICY IF EXISTS client_account_movements_select_policy ON client_account_movements;
CREATE POLICY client_account_movements_select_policy 
  ON client_account_movements FOR SELECT
  USING (get_user_role() IN ('Administrador', 'Operador'));

-- Policy: INSERT - Solo Admin y Operador
DROP POLICY IF EXISTS client_account_movements_insert_policy ON client_account_movements;
CREATE POLICY client_account_movements_insert_policy 
  ON client_account_movements FOR INSERT
  WITH CHECK (get_user_role() IN ('Administrador', 'Operador'));

-- Policy: UPDATE - Solo Admin
DROP POLICY IF EXISTS client_account_movements_update_policy ON client_account_movements;
CREATE POLICY client_account_movements_update_policy 
  ON client_account_movements FOR UPDATE
  USING (get_user_role() = 'Administrador');

-- Policy: DELETE - Solo Admin
DROP POLICY IF EXISTS client_account_movements_delete_policy ON client_account_movements;
CREATE POLICY client_account_movements_delete_policy 
  ON client_account_movements FOR DELETE
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- 6. COMENTARIOS Y DOCUMENTACIÓN
-- =====================================================

COMMENT ON TABLE client_account_movements IS 'Registro de movimientos de cuenta corriente de clientes';
COMMENT ON COLUMN client_account_movements.movement_type IS 'debito = cliente debe, credito = cliente paga';
COMMENT ON COLUMN client_account_movements.balance_after IS 'Balance del cliente después de este movimiento';
COMMENT ON FUNCTION register_client_payment IS 'Registra un pago manual del cliente (reduce su deuda)';

-- =====================================================
-- SCRIPT COMPLETADO
-- =====================================================
-- Para ejecutar este script:
-- 1. Copia todo el contenido
-- 2. Pega en Supabase SQL Editor
-- 3. Ejecuta
-- =====================================================

