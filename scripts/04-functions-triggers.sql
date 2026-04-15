-- MetalFlow - Prensadora Marquez
-- Funciones y triggers para automatización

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

-- Función para crear movimiento de caja automático cuando se paga una boleta
CREATE OR REPLACE FUNCTION create_cash_movement_on_payment()
RETURNS TRIGGER AS $$
BEGIN
    -- CASO 1: UPDATE - Boleta cambia de "pendiente" a "pagada" (pago posterior)
    -- CASO 2: INSERT - Boleta se crea directamente como "pagada" (pago de contado)
    IF (TG_OP = 'UPDATE' AND OLD.status != 'pagada' AND NEW.status = 'pagada') OR
       (TG_OP = 'INSERT' AND NEW.status = 'pagada') THEN
        
        INSERT INTO cash_movements (
            movement_type,
            category,
            currency,
            amount,
            description,
            ticket_id,
            created_by
        ) VALUES (
            -- Si es COMPRA (ingreso) → SALE dinero de caja (egreso)
            -- Si es VENTA (egreso) → ENTRA dinero a caja (ingreso)
            CASE WHEN NEW.ticket_type = 'ingreso' THEN 'egreso' ELSE 'ingreso' END,
            CASE WHEN NEW.ticket_type = 'ingreso' THEN 'Compra de materiales' ELSE 'Venta de materiales' END,
            NEW.currency,
            NEW.total_amount,
            CASE 
                WHEN TG_OP = 'INSERT' THEN 'Pago de contado - Boleta ' || NEW.ticket_number
                ELSE 'Movimiento automático por boleta ' || NEW.ticket_number
            END,
            NEW.id,
            NEW.created_by
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para crear movimiento de caja automático (UPDATE y INSERT)
DROP TRIGGER IF EXISTS create_cash_movement_on_ticket_payment ON tickets;
DROP TRIGGER IF EXISTS create_cash_movement_on_ticket_insert ON tickets;

CREATE TRIGGER create_cash_movement_on_ticket_payment
    AFTER INSERT OR UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION create_cash_movement_on_payment();

-- Función para calcular precio promedio de compra
CREATE OR REPLACE FUNCTION update_average_purchase_price()
RETURNS TRIGGER AS $$
DECLARE
    ticket_type_val VARCHAR;
    current_avg_ars DECIMAL(15,2);
    current_avg_usd DECIMAL(15,2);
    current_stock_val DECIMAL(10,3);
    new_avg DECIMAL(15,2);
BEGIN
    -- Solo actualizar para boletas de ingreso (compras)
    SELECT ticket_type INTO ticket_type_val FROM tickets WHERE id = NEW.ticket_id;
    
    IF ticket_type_val = 'ingreso' THEN
        -- Obtener valores actuales del material
        SELECT current_stock, avg_purchase_price_ars, avg_purchase_price_usd 
        INTO current_stock_val, current_avg_ars, current_avg_usd
        FROM materials WHERE id = NEW.material_id;
        
        -- Calcular nuevo precio promedio ponderado
        IF current_stock_val > 0 THEN
            SELECT currency INTO ticket_type_val FROM tickets WHERE id = NEW.ticket_id;
            
            IF ticket_type_val = 'ARS' THEN
                new_avg := ((current_avg_ars * (current_stock_val - NEW.quantity)) + (NEW.unit_price * NEW.quantity)) / current_stock_val;
                UPDATE materials SET avg_purchase_price_ars = new_avg WHERE id = NEW.material_id;
            ELSE
                new_avg := ((current_avg_usd * (current_stock_val - NEW.quantity)) + (NEW.unit_price * NEW.quantity)) / current_stock_val;
                UPDATE materials SET avg_purchase_price_usd = new_avg WHERE id = NEW.material_id;
            END IF;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar precio promedio
CREATE TRIGGER update_avg_price_on_purchase
    AFTER INSERT ON ticket_items
    FOR EACH ROW EXECUTE FUNCTION update_average_purchase_price();
