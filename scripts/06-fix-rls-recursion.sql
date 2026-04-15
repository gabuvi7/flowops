-- =====================================================
-- FIX: RECURSIÓN INFINITA EN POLÍTICAS RLS
-- =====================================================
-- Este script corrige el error de recursión infinita
-- usando una función helper que obtiene el rol del JWT

-- =====================================================
-- PASO 1: ELIMINAR TODAS LAS POLÍTICAS EXISTENTES
-- =====================================================

-- Usuarios
DROP POLICY IF EXISTS "Administradores pueden ver todos los usuarios" ON users;
DROP POLICY IF EXISTS "Usuarios pueden ver su propio perfil" ON users;
DROP POLICY IF EXISTS "Administradores pueden insertar usuarios" ON users;
DROP POLICY IF EXISTS "Administradores pueden actualizar usuarios" ON users;
DROP POLICY IF EXISTS "Administradores pueden eliminar usuarios" ON users;

-- Clientes
DROP POLICY IF EXISTS "Usuarios activos pueden ver clientes" ON clients;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden insertar clientes" ON clients;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden actualizar clientes" ON clients;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar clientes" ON clients;

-- Materiales
DROP POLICY IF EXISTS "Usuarios activos pueden ver materiales" ON materials;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden insertar materiales" ON materials;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden actualizar materiales" ON materials;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar materiales" ON materials;

-- Tickets
DROP POLICY IF EXISTS "Usuarios activos pueden ver tickets" ON tickets;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden insertar tickets" ON tickets;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden actualizar tickets" ON tickets;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar tickets" ON tickets;

-- Ticket Items
DROP POLICY IF EXISTS "Usuarios activos pueden ver ticket_items" ON ticket_items;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden insertar ticket_items" ON ticket_items;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden actualizar ticket_items" ON ticket_items;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar ticket_items" ON ticket_items;

-- Movimientos de Caja
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden ver cash_movements" ON cash_movements;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden insertar cash_movements" ON cash_movements;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden actualizar cash_movements" ON cash_movements;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar cash_movements" ON cash_movements;

-- Configuración del Sistema
DROP POLICY IF EXISTS "Solo Administradores pueden ver system_settings" ON system_settings;
DROP POLICY IF EXISTS "Solo Administradores pueden insertar system_settings" ON system_settings;
DROP POLICY IF EXISTS "Solo Administradores pueden actualizar system_settings" ON system_settings;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar system_settings" ON system_settings;

-- =====================================================
-- PASO 2: CREAR FUNCIÓN HELPER PARA OBTENER ROL DEL USUARIO
-- =====================================================

-- Esta función obtiene el rol del usuario desde la tabla users
-- SIN causar recursión, usando SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role
  FROM public.users
  WHERE id = auth.uid();
  
  RETURN user_role;
END;
$$;

-- Dar permisos para ejecutar la función
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;

-- =====================================================
-- PASO 3: POLÍTICAS PARA USUARIOS (SIN RECURSIÓN)
-- =====================================================

-- Todos los usuarios autenticados pueden ver su propio perfil
CREATE POLICY "users_select_own" ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Administradores pueden ver todos los usuarios
CREATE POLICY "users_select_admin" ON users
  FOR SELECT
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- Solo Administradores pueden insertar usuarios
CREATE POLICY "users_insert_admin" ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() = 'Administrador');

-- Solo Administradores pueden actualizar usuarios
CREATE POLICY "users_update_admin" ON users
  FOR UPDATE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- Solo Administradores pueden eliminar usuarios
CREATE POLICY "users_delete_admin" ON users
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 4: POLÍTICAS PARA CLIENTES
-- =====================================================

-- Todos los usuarios activos pueden ver clientes
CREATE POLICY "clients_select_all" ON clients
  FOR SELECT
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador', 'Consultor')
  );

-- Solo Admins y Operadores pueden insertar clientes
CREATE POLICY "clients_insert_admin_operator" ON clients
  FOR INSERT
  TO authenticated
  WITH CHECK (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Admins y Operadores pueden actualizar clientes
CREATE POLICY "clients_update_admin_operator" ON clients
  FOR UPDATE
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Administradores pueden eliminar clientes
CREATE POLICY "clients_delete_admin" ON clients
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 5: POLÍTICAS PARA MATERIALES
-- =====================================================

-- Todos los usuarios activos pueden ver materiales
CREATE POLICY "materials_select_all" ON materials
  FOR SELECT
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador', 'Consultor')
  );

-- Solo Admins y Operadores pueden insertar materiales
CREATE POLICY "materials_insert_admin_operator" ON materials
  FOR INSERT
  TO authenticated
  WITH CHECK (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Admins y Operadores pueden actualizar materiales
CREATE POLICY "materials_update_admin_operator" ON materials
  FOR UPDATE
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Administradores pueden eliminar materiales
CREATE POLICY "materials_delete_admin" ON materials
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 6: POLÍTICAS PARA TICKETS
-- =====================================================

-- Todos los usuarios activos pueden ver tickets
CREATE POLICY "tickets_select_all" ON tickets
  FOR SELECT
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador', 'Consultor')
  );

-- Solo Admins y Operadores pueden insertar tickets
CREATE POLICY "tickets_insert_admin_operator" ON tickets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Admins y Operadores pueden actualizar tickets
CREATE POLICY "tickets_update_admin_operator" ON tickets
  FOR UPDATE
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Administradores pueden eliminar tickets
CREATE POLICY "tickets_delete_admin" ON tickets
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 7: POLÍTICAS PARA TICKET_ITEMS
-- =====================================================

-- Todos los usuarios activos pueden ver ticket_items
CREATE POLICY "ticket_items_select_all" ON ticket_items
  FOR SELECT
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador', 'Consultor')
  );

-- Solo Admins y Operadores pueden insertar ticket_items
CREATE POLICY "ticket_items_insert_admin_operator" ON ticket_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Admins y Operadores pueden actualizar ticket_items
CREATE POLICY "ticket_items_update_admin_operator" ON ticket_items
  FOR UPDATE
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Administradores pueden eliminar ticket_items
CREATE POLICY "ticket_items_delete_admin" ON ticket_items
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 8: POLÍTICAS PARA CASH_MOVEMENTS
-- Consultores NO tienen acceso
-- =====================================================

-- Solo Admins y Operadores pueden ver cash_movements
CREATE POLICY "cash_movements_select_admin_operator" ON cash_movements
  FOR SELECT
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Admins y Operadores pueden insertar cash_movements
CREATE POLICY "cash_movements_insert_admin_operator" ON cash_movements
  FOR INSERT
  TO authenticated
  WITH CHECK (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Admins y Operadores pueden actualizar cash_movements
CREATE POLICY "cash_movements_update_admin_operator" ON cash_movements
  FOR UPDATE
  TO authenticated
  USING (
    get_user_role() IN ('Administrador', 'Operador')
  );

-- Solo Administradores pueden eliminar cash_movements
CREATE POLICY "cash_movements_delete_admin" ON cash_movements
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 9: POLÍTICAS PARA SYSTEM_SETTINGS
-- Solo Administradores
-- =====================================================

-- Solo Administradores pueden ver system_settings
CREATE POLICY "system_settings_select_admin" ON system_settings
  FOR SELECT
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- Solo Administradores pueden insertar system_settings
CREATE POLICY "system_settings_insert_admin" ON system_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() = 'Administrador');

-- Solo Administradores pueden actualizar system_settings
CREATE POLICY "system_settings_update_admin" ON system_settings
  FOR UPDATE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- Solo Administradores pueden eliminar system_settings
CREATE POLICY "system_settings_delete_admin" ON system_settings
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 10: VERIFICACIÓN
-- =====================================================

-- Ver todas las políticas creadas
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Ver la función helper
SELECT 
  proname as function_name,
  prosecdef as is_security_definer,
  provolatile as volatility
FROM pg_proc 
WHERE proname = 'get_user_role';

-- =====================================================
-- NOTAS IMPORTANTES
-- =====================================================
-- 
-- 1. La función get_user_role() usa SECURITY DEFINER para
--    evitar recursión, ejecutándose con permisos del creador
-- 
-- 2. La función es STABLE (no cambia durante la transacción)
--    lo que permite a PostgreSQL cachear el resultado
-- 
-- 3. Ahora las políticas NO consultan la tabla users directamente
--    en sus condiciones, evitando la recursión
-- 
-- 4. Los usuarios necesitan tener un registro en la tabla users
--    para que la función get_user_role() devuelva su rol
-- 
-- =====================================================

