-- =====================================================
-- VERIFICACIÓN DE LA BASE DE DATOS
-- =====================================================
-- Ejecutar estas consultas para verificar que todo esté bien configurado

-- 1. Verificar que todas las tablas se crearon correctamente
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- 2. Verificar que los materiales se insertaron
SELECT COUNT(*) as total_materiales, 
       COUNT(DISTINCT category) as categorias_diferentes
FROM materials;

-- 3. Verificar configuraciones del sistema
SELECT setting_key, setting_value, description 
FROM system_settings 
ORDER BY setting_key;

-- 4. Verificar que RLS está habilitado
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- 5. Verificar funciones creadas
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('update_updated_at_column', 'generate_ticket_number', 'update_material_stock')
ORDER BY routine_name;

-- 6. Verificar triggers creados
SELECT trigger_name, event_object_table, action_timing, event_manipulation
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- =====================================================
-- RESULTADOS ESPERADOS:
-- =====================================================
-- 1. Deberías ver 7 tablas: users, clients, materials, tickets, ticket_items, cash_movements, system_settings
-- 2. Deberías ver 20 materiales en 7 categorías diferentes
-- 3. Deberías ver 6 configuraciones del sistema
-- 4. Todas las tablas deberían tener rowsecurity = true
-- 5. Deberías ver 3 funciones creadas
-- 6. Deberías ver varios triggers para actualización automática
