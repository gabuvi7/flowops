-- =====================================================
-- ACTUALIZACIÓN DE RLS PARA RESTRINGIR CONSULTORES
-- =====================================================
-- Este script actualiza las políticas RLS para que los consultores
-- solo tengan acceso de lectura a información básica, sin datos financieros

-- =====================================================
-- ELIMINAR POLÍTICAS EXISTENTES (si existen)
-- =====================================================

-- Usuarios
DROP POLICY IF EXISTS "Administradores pueden ver todos los usuarios" ON users;
DROP POLICY IF EXISTS "Administradores pueden insertar usuarios" ON users;
DROP POLICY IF EXISTS "Administradores pueden actualizar usuarios" ON users;
DROP POLICY IF EXISTS "Usuarios pueden ver su propio perfil" ON users;

-- Clientes
DROP POLICY IF EXISTS "Usuarios activos pueden ver clientes" ON clients;
DROP POLICY IF EXISTS "Usuarios activos pueden insertar clientes" ON clients;
DROP POLICY IF EXISTS "Usuarios activos pueden actualizar clientes" ON clients;
DROP POLICY IF EXISTS "Usuarios activos pueden eliminar clientes" ON clients;

-- Materiales
DROP POLICY IF EXISTS "Usuarios activos pueden ver materiales" ON materials;
DROP POLICY IF EXISTS "Usuarios activos pueden insertar materiales" ON materials;
DROP POLICY IF EXISTS "Usuarios activos pueden actualizar materiales" ON materials;
DROP POLICY IF EXISTS "Usuarios activos pueden eliminar materiales" ON materials;

-- Tickets
DROP POLICY IF EXISTS "Usuarios activos pueden ver tickets" ON tickets;
DROP POLICY IF EXISTS "Usuarios activos pueden insertar tickets" ON tickets;
DROP POLICY IF EXISTS "Usuarios activos pueden actualizar tickets" ON tickets;
DROP POLICY IF EXISTS "Usuarios activos pueden eliminar tickets" ON tickets;

-- Ticket Items
DROP POLICY IF EXISTS "Usuarios activos pueden ver ticket_items" ON ticket_items;
DROP POLICY IF EXISTS "Usuarios activos pueden insertar ticket_items" ON ticket_items;
DROP POLICY IF EXISTS "Usuarios activos pueden actualizar ticket_items" ON ticket_items;
DROP POLICY IF EXISTS "Usuarios activos pueden eliminar ticket_items" ON ticket_items;

-- Movimientos de Caja
DROP POLICY IF EXISTS "Usuarios activos pueden ver movimientos" ON cash_movements;
DROP POLICY IF EXISTS "Usuarios activos pueden insertar movimientos" ON cash_movements;
DROP POLICY IF EXISTS "Usuarios activos pueden actualizar movimientos" ON cash_movements;
DROP POLICY IF EXISTS "Usuarios activos pueden eliminar movimientos" ON cash_movements;

-- Configuración del Sistema
DROP POLICY IF EXISTS "Administradores pueden ver configuración" ON system_settings;
DROP POLICY IF EXISTS "Administradores pueden actualizar configuración" ON system_settings;

-- =====================================================
-- POLÍTICAS PARA USUARIOS
-- Solo administradores pueden gestionar usuarios
-- Los usuarios pueden ver su propio perfil
-- =====================================================

CREATE POLICY "Administradores pueden ver todos los usuarios" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

CREATE POLICY "Usuarios pueden ver su propio perfil" ON users
  FOR SELECT USING (
    id = auth.uid()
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

CREATE POLICY "Administradores pueden eliminar usuarios" ON users
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'Administrador' AND u.is_active = true
    )
  );

-- =====================================================
-- POLÍTICAS PARA CLIENTES
-- Todos pueden ver (incluidos consultores)
-- Solo Administradores y Operadores pueden modificar
-- =====================================================

CREATE POLICY "Usuarios activos pueden ver clientes" ON clients
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden insertar clientes" ON clients
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden actualizar clientes" ON clients
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden eliminar clientes" ON clients
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

-- =====================================================
-- POLÍTICAS PARA MATERIALES
-- Todos pueden ver (incluidos consultores)
-- Solo Administradores y Operadores pueden modificar
-- =====================================================

CREATE POLICY "Usuarios activos pueden ver materiales" ON materials
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden insertar materiales" ON materials
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden actualizar materiales" ON materials
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden eliminar materiales" ON materials
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

-- =====================================================
-- POLÍTICAS PARA TICKETS
-- Todos pueden ver (incluidos consultores)
-- Solo Administradores y Operadores pueden modificar
-- =====================================================

CREATE POLICY "Usuarios activos pueden ver tickets" ON tickets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden insertar tickets" ON tickets
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden actualizar tickets" ON tickets
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden eliminar tickets" ON tickets
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

-- =====================================================
-- POLÍTICAS PARA TICKET_ITEMS
-- Todos pueden ver (incluidos consultores)
-- Solo Administradores y Operadores pueden modificar
-- =====================================================

CREATE POLICY "Usuarios activos pueden ver ticket_items" ON ticket_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden insertar ticket_items" ON ticket_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden actualizar ticket_items" ON ticket_items
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden eliminar ticket_items" ON ticket_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

-- =====================================================
-- POLÍTICAS PARA CASH_MOVEMENTS
-- Solo Administradores y Operadores pueden ver y gestionar
-- Consultores NO tienen acceso a movimientos de caja
-- =====================================================

CREATE POLICY "Solo Admins y Operadores pueden ver cash_movements" ON cash_movements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden insertar cash_movements" ON cash_movements
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Admins y Operadores pueden actualizar cash_movements" ON cash_movements
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden eliminar cash_movements" ON cash_movements
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

-- =====================================================
-- POLÍTICAS PARA SYSTEM_SETTINGS
-- Solo Administradores pueden ver y modificar
-- =====================================================

CREATE POLICY "Solo Administradores pueden ver system_settings" ON system_settings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden insertar system_settings" ON system_settings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden actualizar system_settings" ON system_settings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

CREATE POLICY "Solo Administradores pueden eliminar system_settings" ON system_settings
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
        AND u.role = 'Administrador'
        AND u.is_active = true
    )
  );

-- =====================================================
-- VERIFICACIÓN
-- =====================================================
-- Ejecuta esto para ver las políticas creadas:
-- SELECT schemaname, tablename, policyname, roles, cmd 
-- FROM pg_policies 
-- WHERE schemaname = 'public' 
-- ORDER BY tablename, policyname;

