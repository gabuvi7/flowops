-- MetalFlow - Prensadora Marquez
-- Configuración de Row Level Security (RLS)

-- Habilitar RLS en todas las tablas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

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

-- Políticas similares para materiales, boletas, etc.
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
