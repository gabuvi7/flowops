-- FlowOps seed data
-- Datos iniciales del sistema
-- Requiere scripts/20-multi-tenant-foundation.sql si la BD tiene organization_id NOT NULL.

-- Insertar configuraciones iniciales del sistema
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('company_name', 'FlowOps', 'Nombre de la empresa'),
('enable_low_stock_alerts', 'true', 'Habilitar alertas de stock bajo'),
('default_currency', 'ARS', 'Moneda por defecto del sistema'),
('low_stock_threshold', '10', 'Umbral mínimo de stock para alertas'),
('ticket_number_prefix_ingreso', 'ING', 'Prefijo para números de boletas de ingreso'),
('ticket_number_prefix_egreso', 'EGR', 'Prefijo para números de boletas de egreso');

-- Insertar materiales predefinidos basados en las boletas reales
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
('R. MIXTO', 'Mixto', 'kg', 30, 150.00, 0.15);

-- Insertar usuario administrador inicial (se debe cambiar la contraseña)
-- Nota: En Supabase, los usuarios se crean a través de Auth, no directamente en la tabla
-- Este es solo un ejemplo de la estructura
INSERT INTO users (id, email, full_name, role, is_active, organization_id) VALUES
('00000000-0000-0000-0000-000000000001', 'admin@demo.flowops.local', 'Administrador Sistema', 'Administrador', true, '11111111-1111-1111-1111-111111111111');

-- Insertar algunos clientes de ejemplo
INSERT INTO clients (name, client_type, document_type, document_number, phone, email, address, is_active) VALUES
('Juan Pérez', 'particular', 'DNI', '12345678', '11-1234-5678', 'juan@email.com', 'Av. Corrientes 1234, CABA', true),
('Metalúrgica San Martín S.A.', 'empresa', 'CUIT', '30-12345678-9', '11-8765-4321', 'info@metalurgicasm.com', 'Parque Industrial San Martín', true),
('María González', 'particular', 'DNI', '87654321', '11-9876-5432', 'maria@email.com', 'Av. Rivadavia 5678, CABA', true);
