-- =====================================================
-- LIMPIEZA COMPLETA Y REAPLICACIÓN DE RLS
-- =====================================================
-- Este script elimina TODAS las políticas viejas
-- y las reemplaza solo con las nuevas sin recursión

-- =====================================================
-- PASO 1: DESHABILITAR RLS TEMPORALMENTE
-- =====================================================

ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE materials DISABLE ROW LEVEL SECURITY;
ALTER TABLE tickets DISABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE cash_movements DISABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings DISABLE ROW LEVEL SECURITY;

-- =====================================================
-- PASO 2: ELIMINAR TODAS LAS POLÍTICAS EXISTENTES
-- =====================================================

-- Drop all policies on users
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'users' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON users';
  END LOOP;
END $$;

-- Drop all policies on clients
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'clients' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON clients';
  END LOOP;
END $$;

-- Drop all policies on materials
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'materials' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON materials';
  END LOOP;
END $$;

-- Drop all policies on tickets
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'tickets' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON tickets';
  END LOOP;
END $$;

-- Drop all policies on ticket_items
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'ticket_items' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON ticket_items';
  END LOOP;
END $$;

-- Drop all policies on cash_movements
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'cash_movements' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON cash_movements';
  END LOOP;
END $$;

-- Drop all policies on system_settings
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'system_settings' AND schemaname = 'public') LOOP
    EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON system_settings';
  END LOOP;
END $$;

-- =====================================================
-- PASO 3: ELIMINAR FUNCIONES VIEJAS QUE CAUSAN RECURSIÓN
-- =====================================================

DROP FUNCTION IF EXISTS is_admin() CASCADE;
DROP FUNCTION IF EXISTS users_table_is_empty() CASCADE;

-- =====================================================
-- PASO 4: CREAR/RECREAR FUNCIÓN HELPER
-- =====================================================

-- Eliminar si existe
DROP FUNCTION IF EXISTS public.get_user_role() CASCADE;

-- Crear función helper para obtener rol sin recursión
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

-- Dar permisos
GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role() TO anon;

-- =====================================================
-- PASO 5: HABILITAR RLS EN TODAS LAS TABLAS
-- =====================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- PASO 6: POLÍTICAS PARA USERS
-- =====================================================

-- Usuarios pueden ver su propio perfil
CREATE POLICY "users_select_own" ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Administradores pueden ver todos los usuarios
CREATE POLICY "users_select_admin" ON users
  FOR SELECT
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- Administradores pueden insertar usuarios
CREATE POLICY "users_insert_admin" ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() = 'Administrador');

-- Administradores pueden actualizar usuarios
CREATE POLICY "users_update_admin" ON users
  FOR UPDATE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- Administradores pueden eliminar usuarios
CREATE POLICY "users_delete_admin" ON users
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 7: POLÍTICAS PARA CLIENTS
-- =====================================================

CREATE POLICY "clients_select_all" ON clients
  FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador', 'Consultor'));

CREATE POLICY "clients_insert_admin_operator" ON clients
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "clients_update_admin_operator" ON clients
  FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "clients_delete_admin" ON clients
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 8: POLÍTICAS PARA MATERIALS
-- =====================================================

CREATE POLICY "materials_select_all" ON materials
  FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador', 'Consultor'));

CREATE POLICY "materials_insert_admin_operator" ON materials
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "materials_update_admin_operator" ON materials
  FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "materials_delete_admin" ON materials
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 9: POLÍTICAS PARA TICKETS
-- =====================================================

CREATE POLICY "tickets_select_all" ON tickets
  FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador', 'Consultor'));

CREATE POLICY "tickets_insert_admin_operator" ON tickets
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "tickets_update_admin_operator" ON tickets
  FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "tickets_delete_admin" ON tickets
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 10: POLÍTICAS PARA TICKET_ITEMS
-- =====================================================

CREATE POLICY "ticket_items_select_all" ON ticket_items
  FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador', 'Consultor'));

CREATE POLICY "ticket_items_insert_admin_operator" ON ticket_items
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "ticket_items_update_admin_operator" ON ticket_items
  FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "ticket_items_delete_admin" ON ticket_items
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 11: POLÍTICAS PARA CASH_MOVEMENTS
-- Consultores NO tienen acceso
-- =====================================================

CREATE POLICY "cash_movements_select_admin_operator" ON cash_movements
  FOR SELECT
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "cash_movements_insert_admin_operator" ON cash_movements
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "cash_movements_update_admin_operator" ON cash_movements
  FOR UPDATE
  TO authenticated
  USING (get_user_role() IN ('Administrador', 'Operador'));

CREATE POLICY "cash_movements_delete_admin" ON cash_movements
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 12: POLÍTICAS PARA SYSTEM_SETTINGS
-- Solo Administradores
-- =====================================================

CREATE POLICY "system_settings_select_admin" ON system_settings
  FOR SELECT
  TO authenticated
  USING (get_user_role() = 'Administrador');

CREATE POLICY "system_settings_insert_admin" ON system_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (get_user_role() = 'Administrador');

CREATE POLICY "system_settings_update_admin" ON system_settings
  FOR UPDATE
  TO authenticated
  USING (get_user_role() = 'Administrador');

CREATE POLICY "system_settings_delete_admin" ON system_settings
  FOR DELETE
  TO authenticated
  USING (get_user_role() = 'Administrador');

-- =====================================================
-- PASO 13: VERIFICACIÓN FINAL
-- =====================================================

-- Ver que solo existan las nuevas políticas
SELECT 
  tablename,
  COUNT(*) as num_policies
FROM pg_policies 
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY tablename;

-- Ver detalles de todas las políticas
SELECT 
  tablename,
  policyname,
  cmd,
  CASE 
    WHEN qual LIKE '%get_user_role()%' THEN '✅ Sin recursión'
    WHEN qual LIKE '%auth.uid() = id%' THEN '✅ Sin recursión'
    WHEN qual LIKE '%EXISTS%users%' THEN '⚠️  CON RECURSIÓN'
    ELSE '❓ Revisar'
  END as status
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Ver la función helper
SELECT 
  proname as function_name,
  prosecdef as is_security_definer
FROM pg_proc 
WHERE proname = 'get_user_role';

-- =====================================================
-- RESULTADO ESPERADO
-- =====================================================
-- 
-- Después de este script deberías tener:
-- - users: 5 políticas (select_own, select_admin, insert_admin, update_admin, delete_admin)
-- - clients: 4 políticas (select_all, insert, update, delete)
-- - materials: 4 políticas (select_all, insert, update, delete)
-- - tickets: 4 políticas (select_all, insert, update, delete)
-- - ticket_items: 4 políticas (select_all, insert, update, delete)
-- - cash_movements: 4 políticas (select, insert, update, delete)
-- - system_settings: 4 políticas (select, insert, update, delete)
-- 
-- TODAS las políticas deben mostrar "✅ Sin recursión"
-- 
-- =====================================================

