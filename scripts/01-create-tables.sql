-- MetalFlow - Prensadora Marquez
-- Script de creación de tablas para Supabase
-- Ejecutar en orden numérico

-- Habilitar Row Level Security
-- Nota: Esta configuración se hace automáticamente en Supabase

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

-- Índices para mejorar performance
CREATE INDEX IF NOT EXISTS idx_tickets_client_id ON tickets(client_id);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets(created_at);
CREATE INDEX IF NOT EXISTS idx_ticket_items_ticket_id ON ticket_items(ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_items_material_id ON ticket_items(material_id);
CREATE INDEX IF NOT EXISTS idx_cash_movements_created_at ON cash_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_cash_movements_currency ON cash_movements(currency);
CREATE INDEX IF NOT EXISTS idx_materials_category ON materials(category);
CREATE INDEX IF NOT EXISTS idx_clients_document_number ON clients(document_number);
