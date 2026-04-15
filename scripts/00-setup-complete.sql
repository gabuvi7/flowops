-- =====================================================
-- PRENSADORA MARQUEZ - CONFIGURACIÓN COMPLETA DE BD
-- =====================================================
-- Script consolidado para ejecutar en Supabase SQL Editor
-- Incluye: tablas, seguridad, funciones, triggers y datos iniciales
-- =====================================================

-- =====================================================
-- 1. CREACIÓN DE TABLAS
-- =====================================================

-- Tabla de usuarios del sistema
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('Administrador', 'Operador', 'Consultor')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  client_type VARCHAR(20) NOT NULL CHECK (client_type IN ('particular', 'empresa')),
  document_type VARCHAR(10) CHECK (document_type IN ('DNI', 'CUIT')),
  document_number VARCHAR(20),
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  is_special BOOLEAN DEFAULT false,
  commission_rate DECIMAL(5,2) DEFAULT 0,
  current_account_balance_ars DECIMAL(15,2) DEFAULT 0,
  current_account_balance_usd DECIMAL(15,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de materiales
CREATE TABLE IF NOT EXISTS materials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  unit VARCHAR(20) NOT NULL CHECK (unit IN ('kg', 'ton', 'unidad', 'metro')),
  current_stock DECIMAL(10,3) DEFAULT 0,
  min_stock DECIMAL(10,3) DEFAULT 0,
  avg_purchase_price_ars DECIMAL(15,2) DEFAULT 0,
  avg_purchase_price_usd DECIMAL(15,2) DEFAULT 0,
  current_sale_price_ars DECIMAL(15,2) DEFAULT 0,
  current_sale_price_usd DECIMAL(15,2) DEFAULT 0,
  margin_percentage DECIMAL(5,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de boletas (tickets)
CREATE TABLE IF NOT EXISTS tickets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_number VARCHAR(20) NOT NULL UNIQUE,
  ticket_type VARCHAR(10) NOT NULL CHECK (ticket_type IN ('ingreso', 'egreso')),
  client_id UUID REFERENCES clients(id),
  currency VARCHAR(3) NOT NULL CHECK (currency IN ('ARS', 'USD')),
  subtotal DECIMAL(15,2) DEFAULT 0,
  discount_percentage DECIMAL(5,2) DEFAULT 0,
  discount_amount DECIMAL(15,2) DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'pagada', 'cancelada')),
  payment_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de items de boletas
CREATE TABLE IF NOT EXISTS ticket_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  material_id UUID REFERENCES materials(id),
  quantity DECIMAL(10,3) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  discount_percentage DECIMAL(5,2) DEFAULT 0,
  line_total DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de movimientos de caja
CREATE TABLE IF NOT EXISTS cash_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('ingreso', 'egreso')),
  category VARCHAR(50) NOT NULL,
  currency VARCHAR(3) NOT NULL CHECK (currency IN ('ARS', 'USD')),
  amount DECIMAL(15,2) NOT NULL,
  description TEXT NOT NULL,
  ticket_id UUID REFERENCES tickets(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de configuraciones del sistema
CREATE TABLE IF NOT EXISTS system_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. ÍNDICES PARA PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_tickets_client_id ON tickets(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets(created_at);
CREATE INDEX IF NOT EXISTS idx_ticket_items_ticket_id ON ticket_items(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_items_material_id ON ticket_items(material_id);
CREATE INDEX IF NOT EXISTS idx_cash_movements_created_at ON cash_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_cash_movements_currency ON cash_movements(currency);
CREATE INDEX IF NOT EXISTS idx_materials_category ON materials(category);
CREATE INDEX IF NOT EXISTS idx_clients_document_number ON clients(document_number);

-- =====================================================
-- 3. HABILITAR ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 4. POLÍTICAS DE SEGURIDAD
-- =====================================================

-- Políticas para usuarios (solo administradores pueden gestionar usuarios)
CREATE POLICY "Administradores pueden ver todos los usuarios" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

CREATE POLICY "Administradores pueden insertar usuarios" ON users
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

CREATE POLICY "Administradores pueden actualizar usuarios" ON users
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

-- Políticas para clientes (todos los usuarios activos pueden ver y gestionar)
CREATE POLICY "Usuarios activos pueden ver clientes" ON clients
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios activos pueden insertar clientes" ON clients
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios activos pueden actualizar clientes" ON clients
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

-- Políticas para materiales
CREATE POLICY "Usuarios activos pueden ver materiales" ON materials
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios activos pueden gestionar materiales" ON materials
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

-- Políticas para boletas
CREATE POLICY "Usuarios activos pueden ver boletas" ON tickets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios activos pueden crear boletas" ON tickets
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

-- Políticas para items de boletas
CREATE POLICY "Usuarios activos pueden ver items de boletas" ON ticket_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios activos pueden crear items de boletas" ON ticket_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

-- Políticas para movimientos de caja
CREATE POLICY "Usuarios activos pueden ver movimientos de caja" ON cash_movements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios activos pueden crear movimientos de caja" ON cash_movements
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

-- Políticas para configuraciones (solo administradores)
CREATE POLICY "Administradores pueden ver configuraciones" ON system_settings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

CREATE POLICY "Administradores pueden gestionar configuraciones" ON system_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

-- =====================================================
-- 5. FUNCIONES Y TRIGGERS
-- =====================================================

-- Función para actualizar timestamp de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at automáticamente
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_materials_updated_at BEFORE UPDATE ON materials
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para generar números de boleta automáticamente
CREATE OR REPLACE FUNCTION generate_ticket_number(ticket_type_param VARCHAR)
RETURNS VARCHAR AS $$
DECLARE
    prefix VARCHAR;
    next_number INTEGER;
    formatted_number VARCHAR;
BEGIN
    -- Obtener el prefijo según el tipo
    IF ticket_type_param = 'ingreso' THEN
        SELECT setting_value INTO prefix FROM system_settings WHERE setting_key = 'ticket_number_prefix_ingreso';
        IF prefix IS NULL THEN prefix := 'ING'; END IF;
    ELSE
        SELECT setting_value INTO prefix FROM system_settings WHERE setting_key = 'ticket_number_prefix_egreso';
        IF prefix IS NULL THEN prefix := 'EGR'; END IF;
    END IF;
    
    -- Obtener el siguiente número
    SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_number FROM LENGTH(prefix) + 1) AS INTEGER)), 0) + 1
    INTO next_number
    FROM tickets 
    WHERE ticket_number LIKE prefix || '%';
    
    -- Formatear el número con ceros a la izquierda
    IF ticket_type_param = 'ingreso' THEN
        formatted_number := prefix || LPAD(next_number::TEXT, 8, '0');
    ELSE
        formatted_number := prefix || LPAD(next_number::TEXT, 6, '0');
    END IF;
    
    RETURN formatted_number;
END;
$$ LANGUAGE plpgsql;

-- Función para actualizar stock de materiales
CREATE OR REPLACE FUNCTION update_material_stock()
RETURNS TRIGGER AS $$
DECLARE
    ticket_type_val VARCHAR;
    stock_change DECIMAL(10,3);
BEGIN
    -- Obtener el tipo de boleta
    SELECT ticket_type INTO ticket_type_val FROM tickets WHERE id = NEW.ticket_id;
    
    -- Calcular el cambio de stock
    IF ticket_type_val = 'ingreso' THEN
        stock_change := NEW.quantity; -- Suma al stock
    ELSE
        stock_change := -NEW.quantity; -- Resta del stock
    END IF;
    
    -- Actualizar el stock del material
    UPDATE materials 
    SET current_stock = current_stock + stock_change,
        updated_at = NOW()
    WHERE id = NEW.material_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar stock automáticamente
CREATE TRIGGER update_stock_on_ticket_item_insert
    AFTER INSERT ON ticket_items
    FOR EACH ROW EXECUTE FUNCTION update_material_stock();

-- =====================================================
-- 6. DATOS INICIALES
-- =====================================================

-- Insertar configuraciones iniciales del sistema
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('company_name', 'FlowOps', 'Nombre de la empresa'),
('enable_low_stock_alerts', 'true', 'Habilitar alertas de stock bajo'),
('default_currency', 'ARS', 'Moneda por defecto del sistema'),
('low_stock_threshold', '10', 'Umbral mínimo de stock para alertas'),
('ticket_number_prefix_ingreso', 'ING', 'Prefijo para números de boletas de ingreso'),
('ticket_number_prefix_egreso', 'EGR', 'Prefijo para números de boletas de egreso')
ON CONFLICT (setting_key) DO NOTHING;

-- Insertar materiales predefinidos
INSERT INTO materials (name, category, unit, min_stock, current_sale_price_ars, current_sale_price_usd) VALUES
('COBRE 1°', 'Cobre', 'kg', 50, 1200.00, 1.20),
('COBRE 2°', 'Cobre', 'kg', 50, 1000.00, 1.00),
('BRONCE', 'Bronce', 'kg', 30, 800.00, 0.80),
('BRONCE TRAFILADO', 'Bronce', 'kg', 20, 850.00, 0.85),
('VIRUTA BRONCE', 'Bronce', 'kg', 25, 750.00, 0.75),
('PERFIL', 'Aluminio', 'kg', 40, 300.00, 0.30),
('ALUMINIO BLANCO', 'Aluminio', 'kg', 60, 350.00, 0.35),
('CARTER', 'Aluminio', 'kg', 15, 280.00, 0.28),
('LATAS', 'Aluminio', 'kg', 100, 200.00, 0.20),
('VIRUTA ALUMINIO', 'Aluminio', 'kg', 50, 250.00, 0.25),
('PLOMO', 'Plomo', 'kg', 25, 400.00, 0.40),
('BATERIAS', 'Plomo', 'unidad', 20, 150.00, 0.15),
('BATERIAS GRAL', 'Plomo', 'unidad', 30, 120.00, 0.12),
('PASTA/ZINC', 'Zinc', 'kg', 40, 180.00, 0.18),
('ACERO', 'Acero', 'kg', 200, 80.00, 0.08),
('BOCHAS', 'Acero', 'kg', 50, 90.00, 0.09),
('MOTORES', 'Mixto', 'unidad', 10, 500.00, 0.50),
('R. BRONCE', 'Bronce', 'kg', 20, 700.00, 0.70),
('ESTAÑADO', 'Estaño', 'kg', 15, 600.00, 0.60),
('R. MIXTO', 'Mixto', 'kg', 30, 150.00, 0.15)
ON CONFLICT DO NOTHING;

-- =====================================================
-- ¡CONFIGURACIÓN COMPLETADA!
-- =====================================================
-- La base de datos está lista para usar
-- Recuerda configurar las variables de entorno en tu aplicación
