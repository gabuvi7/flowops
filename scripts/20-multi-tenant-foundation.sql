-- FlowOps — Base multi-tenant (organización por fila)
-- Ejecutar en Supabase SQL Editor DESPUÉS de respaldo.
--
-- Función auxiliar: evita recursión en políticas RLS que consultan public.users.
CREATE OR REPLACE FUNCTION public.current_user_organization_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.users WHERE id = auth.uid() LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_user_organization_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_organization_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_organization_id() TO service_role;

CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND is_active = true AND role = 'Administrador'
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO service_role;

-- Requiere esquema con users, clients, materials, tickets, cash_movements,
-- system_settings, client_account_movements y RPC create_ticket_with_items.
-- Resumen: organizations + organization_id, boletas únicas por org, RPC y RLS.

-- ---------------------------------------------------------------------------
-- 1) Organizaciones
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT organizations_slug_unique UNIQUE (slug)
);

INSERT INTO public.organizations (id, name, slug)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Organización principal',
  'default'
)
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "organizations_select_same_org" ON public.organizations;
CREATE POLICY "organizations_select_same_org"
  ON public.organizations
  FOR SELECT
  USING (id = public.current_user_organization_id());

-- ---------------------------------------------------------------------------
-- 2) Columnas organization_id (idempotente con DO $$)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  ALTER TABLE public.users ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.clients ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.materials ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.tickets ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.cash_movements ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.system_settings ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE public.client_account_movements ADD COLUMN organization_id UUID REFERENCES public.organizations(id);
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- Backfill
UPDATE public.users SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;
UPDATE public.clients SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;
UPDATE public.materials SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;
UPDATE public.tickets SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;
UPDATE public.cash_movements SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;
UPDATE public.system_settings SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;
UPDATE public.client_account_movements SET organization_id = '11111111-1111-1111-1111-111111111111' WHERE organization_id IS NULL;

ALTER TABLE public.users ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE public.clients ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE public.materials ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE public.tickets ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE public.cash_movements ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE public.system_settings ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE public.client_account_movements ALTER COLUMN organization_id SET NOT NULL;

-- ---------------------------------------------------------------------------
-- 3) Restricciones: boletas y settings por organización
-- ---------------------------------------------------------------------------
ALTER TABLE public.tickets DROP CONSTRAINT IF EXISTS tickets_ticket_number_key;

DO $$
BEGIN
  ALTER TABLE public.tickets ADD CONSTRAINT tickets_org_ticket_number_unique UNIQUE (organization_id, ticket_number);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.system_settings DROP CONSTRAINT IF EXISTS system_settings_setting_key_key;

DO $$
BEGIN
  ALTER TABLE public.system_settings ADD CONSTRAINT system_settings_org_setting_key_unique UNIQUE (organization_id, setting_key);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_organization_id ON public.users(organization_id);
CREATE INDEX IF NOT EXISTS idx_clients_organization_id ON public.clients(organization_id);
CREATE INDEX IF NOT EXISTS idx_materials_organization_id ON public.materials(organization_id);
CREATE INDEX IF NOT EXISTS idx_tickets_organization_id ON public.tickets(organization_id);
CREATE INDEX IF NOT EXISTS idx_cash_movements_organization_id ON public.cash_movements(organization_id);
CREATE INDEX IF NOT EXISTS idx_system_settings_organization_id ON public.system_settings(organization_id);
CREATE INDEX IF NOT EXISTS idx_client_account_movements_organization_id ON public.client_account_movements(organization_id);

-- ---------------------------------------------------------------------------
-- 4) generate_ticket_number por organización
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_ticket_number(
  ticket_type_param VARCHAR,
  p_organization_id UUID DEFAULT NULL
)
RETURNS VARCHAR AS $$
DECLARE
  v_org UUID := COALESCE(p_organization_id, '11111111-1111-1111-1111-111111111111'::UUID);
  prefix VARCHAR;
  next_number INTEGER;
  formatted_number VARCHAR;
BEGIN
  IF ticket_type_param = 'ingreso' THEN
    SELECT setting_value INTO prefix
    FROM public.system_settings
    WHERE setting_key = 'ticket_number_prefix_ingreso' AND organization_id = v_org;
    IF prefix IS NULL THEN prefix := 'ING'; END IF;
  ELSE
    SELECT setting_value INTO prefix
    FROM public.system_settings
    WHERE setting_key = 'ticket_number_prefix_egreso' AND organization_id = v_org;
    IF prefix IS NULL THEN prefix := 'EGR'; END IF;
  END IF;

  SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_number FROM LENGTH(prefix) + 1) AS INTEGER)), 0) + 1
  INTO next_number
  FROM public.tickets
  WHERE organization_id = v_org AND ticket_number LIKE prefix || '%';

  IF ticket_type_param = 'ingreso' THEN
    formatted_number := prefix || LPAD(next_number::TEXT, 8, '0');
  ELSE
    formatted_number := prefix || LPAD(next_number::TEXT, 6, '0');
  END IF;

  RETURN formatted_number;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------------
-- 5) RPC create_ticket_with_items — incluye organization_id
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_ticket_with_items(
  p_ticket_type VARCHAR,
  p_client_id UUID DEFAULT NULL,
  p_currency VARCHAR DEFAULT 'ARS',
  p_subtotal DECIMAL DEFAULT 0,
  p_discount_percentage DECIMAL DEFAULT 0,
  p_discount_amount DECIMAL DEFAULT 0,
  p_total_amount DECIMAL DEFAULT 0,
  p_status VARCHAR DEFAULT 'pendiente',
  p_payment_date TIMESTAMPTZ DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_created_by UUID DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::JSONB
)
RETURNS UUID AS $$
DECLARE
  v_ticket_number VARCHAR;
  v_ticket_id UUID;
  v_item JSONB;
  v_org UUID;
BEGIN
  SELECT organization_id INTO v_org FROM public.users WHERE id = p_created_by LIMIT 1;
  IF v_org IS NULL THEN
    v_org := '11111111-1111-1111-1111-111111111111'::UUID;
  END IF;

  v_ticket_number := public.generate_ticket_number(p_ticket_type, v_org);

  INSERT INTO public.tickets (
    ticket_number, ticket_type, client_id, currency,
    subtotal, discount_percentage, discount_amount, total_amount,
    status, payment_date, notes, created_by, organization_id
  ) VALUES (
    v_ticket_number, p_ticket_type, p_client_id, p_currency,
    p_subtotal, p_discount_percentage, p_discount_amount, p_total_amount,
    p_status, p_payment_date, p_notes, p_created_by, v_org
  )
  RETURNING id INTO v_ticket_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO public.ticket_items (
      ticket_id, material_id, quantity, unit_price, discount_percentage, line_total
    ) VALUES (
      v_ticket_id,
      (v_item->>'material_id')::UUID,
      (v_item->>'quantity')::DECIMAL,
      (v_item->>'unit_price')::DECIMAL,
      COALESCE((v_item->>'discount_percentage')::DECIMAL, 0),
      (v_item->>'line_total')::DECIMAL
    );
  END LOOP;

  RETURN v_ticket_id;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------------
-- 6) Trigger: organization_id en INSERTs (triggers y app sin columna explícita)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.tenant_set_organization_id()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_org UUID;
BEGIN
  IF NEW.organization_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'client_account_movements' THEN
    SELECT c.organization_id INTO v_org FROM public.clients c WHERE c.id = NEW.client_id LIMIT 1;
    NEW.organization_id := COALESCE(v_org, '11111111-1111-1111-1111-111111111111'::UUID);
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'cash_movements' THEN
    IF NEW.ticket_id IS NOT NULL THEN
      SELECT t.organization_id INTO v_org FROM public.tickets t WHERE t.id = NEW.ticket_id LIMIT 1;
    END IF;
    IF v_org IS NULL THEN
      SELECT u.organization_id INTO v_org FROM public.users u WHERE u.id = auth.uid() LIMIT 1;
    END IF;
    NEW.organization_id := COALESCE(v_org, '11111111-1111-1111-1111-111111111111'::UUID);
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'tickets' THEN
    IF NEW.created_by IS NOT NULL THEN
      SELECT u.organization_id INTO v_org FROM public.users u WHERE u.id = NEW.created_by LIMIT 1;
    END IF;
    NEW.organization_id := COALESCE(v_org, '11111111-1111-1111-1111-111111111111'::UUID);
    RETURN NEW;
  END IF;

  SELECT u.organization_id INTO v_org FROM public.users u WHERE u.id = auth.uid() LIMIT 1;
  NEW.organization_id := COALESCE(v_org, '11111111-1111-1111-1111-111111111111'::UUID);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_tenant_clients ON public.clients;
CREATE TRIGGER tr_tenant_clients
  BEFORE INSERT ON public.clients
  FOR EACH ROW EXECUTE FUNCTION public.tenant_set_organization_id();

DROP TRIGGER IF EXISTS tr_tenant_materials ON public.materials;
CREATE TRIGGER tr_tenant_materials
  BEFORE INSERT ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.tenant_set_organization_id();

DROP TRIGGER IF EXISTS tr_tenant_tickets ON public.tickets;
CREATE TRIGGER tr_tenant_tickets
  BEFORE INSERT ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.tenant_set_organization_id();

DROP TRIGGER IF EXISTS tr_tenant_cash_movements ON public.cash_movements;
CREATE TRIGGER tr_tenant_cash_movements
  BEFORE INSERT ON public.cash_movements
  FOR EACH ROW EXECUTE FUNCTION public.tenant_set_organization_id();

DROP TRIGGER IF EXISTS tr_tenant_system_settings ON public.system_settings;
CREATE TRIGGER tr_tenant_system_settings
  BEFORE INSERT ON public.system_settings
  FOR EACH ROW EXECUTE FUNCTION public.tenant_set_organization_id();

DROP TRIGGER IF EXISTS tr_tenant_client_account_movements ON public.client_account_movements;
CREATE TRIGGER tr_tenant_client_account_movements
  BEFORE INSERT ON public.client_account_movements
  FOR EACH ROW EXECUTE FUNCTION public.tenant_set_organization_id();

-- ---------------------------------------------------------------------------
-- 7) RLS: reemplazar políticas por aislamiento por organization_id
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Administradores pueden ver todos los usuarios" ON public.users;
DROP POLICY IF EXISTS "Administradores pueden insertar usuarios" ON public.users;
DROP POLICY IF EXISTS "Administradores pueden actualizar usuarios" ON public.users;

CREATE POLICY "users_select_same_org" ON public.users
  FOR SELECT USING (
    organization_id = public.current_user_organization_id()
  );

CREATE POLICY "users_insert_admin_same_org" ON public.users
  FOR INSERT WITH CHECK (
    public.current_user_is_admin()
    AND NEW.organization_id = public.current_user_organization_id()
  );

CREATE POLICY "users_update_admin_same_org" ON public.users
  FOR UPDATE USING (
    public.current_user_is_admin()
    AND users.organization_id = public.current_user_organization_id()
  );

DROP POLICY IF EXISTS "Usuarios activos pueden ver clientes" ON public.clients;
DROP POLICY IF EXISTS "Usuarios activos pueden insertar clientes" ON public.clients;
DROP POLICY IF EXISTS "Usuarios activos pueden actualizar clientes" ON public.clients;

CREATE POLICY "clients_select_same_org" ON public.clients FOR SELECT USING (
  organization_id = public.current_user_organization_id()
);
CREATE POLICY "clients_insert_same_org" ON public.clients FOR INSERT WITH CHECK (
  organization_id = public.current_user_organization_id()
);
CREATE POLICY "clients_update_same_org" ON public.clients FOR UPDATE USING (
  organization_id = public.current_user_organization_id()
);

DROP POLICY IF EXISTS "Usuarios activos pueden ver materiales" ON public.materials;
DROP POLICY IF EXISTS "Usuarios activos pueden gestionar materiales" ON public.materials;

CREATE POLICY "materials_all_same_org" ON public.materials FOR ALL
  USING (organization_id = public.current_user_organization_id())
  WITH CHECK (organization_id = public.current_user_organization_id());

DROP POLICY IF EXISTS "Usuarios activos pueden ver boletas" ON public.tickets;
DROP POLICY IF EXISTS "Usuarios activos pueden crear boletas" ON public.tickets;
DROP POLICY IF EXISTS "Usuarios activos pueden ver tickets" ON public.tickets;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden insertar tickets" ON public.tickets;
DROP POLICY IF EXISTS "Solo Admins y Operadores pueden actualizar tickets" ON public.tickets;
DROP POLICY IF EXISTS "Solo Administradores pueden eliminar tickets" ON public.tickets;
DROP POLICY IF EXISTS "tickets_select_all" ON public.tickets;
DROP POLICY IF EXISTS "tickets_insert_admin_operator" ON public.tickets;
DROP POLICY IF EXISTS "tickets_update_admin_operator" ON public.tickets;
DROP POLICY IF EXISTS "tickets_delete_admin" ON public.tickets;

CREATE POLICY "tickets_select_same_org" ON public.tickets FOR SELECT USING (
  organization_id = public.current_user_organization_id()
);
CREATE OR REPLACE FUNCTION public.current_user_is_admin_or_operator()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND is_active = true
      AND role IN ('Administrador', 'Operador')
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_is_admin_or_operator() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin_or_operator() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin_or_operator() TO service_role;

CREATE POLICY "tickets_insert_operators_same_org" ON public.tickets FOR INSERT WITH CHECK (
  organization_id = public.current_user_organization_id()
  AND public.current_user_is_admin_or_operator()
);
CREATE POLICY "tickets_update_operators_same_org" ON public.tickets FOR UPDATE USING (
  organization_id = public.current_user_organization_id()
  AND public.current_user_is_admin_or_operator()
);

DROP POLICY IF EXISTS "Usuarios activos pueden ver items de boletas" ON public.ticket_items;
DROP POLICY IF EXISTS "Usuarios activos pueden crear items de boletas" ON public.ticket_items;

CREATE POLICY "ticket_items_select_same_org" ON public.ticket_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_id AND t.organization_id = public.current_user_organization_id()
  )
);
CREATE POLICY "ticket_items_insert_operators_same_org" ON public.ticket_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = ticket_id AND t.organization_id = public.current_user_organization_id()
  )
  AND public.current_user_is_admin_or_operator()
);

DROP POLICY IF EXISTS "Usuarios activos pueden ver movimientos de caja" ON public.cash_movements;
DROP POLICY IF EXISTS "Usuarios activos pueden crear movimientos de caja" ON public.cash_movements;

CREATE POLICY "cash_select_same_org" ON public.cash_movements FOR SELECT USING (
  organization_id = public.current_user_organization_id()
);
CREATE POLICY "cash_insert_same_org" ON public.cash_movements FOR INSERT WITH CHECK (
  organization_id = public.current_user_organization_id()
);

DROP POLICY IF EXISTS "Administradores pueden ver configuraciones" ON public.system_settings;
DROP POLICY IF EXISTS "Administradores pueden gestionar configuraciones" ON public.system_settings;

CREATE POLICY "settings_select_admin_same_org" ON public.system_settings FOR SELECT USING (
  organization_id = public.current_user_organization_id()
  AND public.current_user_is_admin()
);
CREATE POLICY "settings_manage_admin_same_org" ON public.system_settings FOR ALL
  USING (
    organization_id = public.current_user_organization_id()
    AND public.current_user_is_admin()
  )
  WITH CHECK (
    organization_id = public.current_user_organization_id()
    AND public.current_user_is_admin()
  );

DROP POLICY IF EXISTS client_account_movements_select_policy ON public.client_account_movements;
DROP POLICY IF EXISTS client_account_movements_insert_policy ON public.client_account_movements;
DROP POLICY IF EXISTS client_account_movements_update_policy ON public.client_account_movements;
DROP POLICY IF EXISTS client_account_movements_delete_policy ON public.client_account_movements;

CREATE POLICY "cam_select_same_org" ON public.client_account_movements FOR SELECT USING (
  organization_id = public.current_user_organization_id()
);
CREATE POLICY "cam_insert_same_org" ON public.client_account_movements FOR INSERT WITH CHECK (
  organization_id = public.current_user_organization_id()
);
CREATE POLICY "cam_update_same_org" ON public.client_account_movements FOR UPDATE USING (
  organization_id = public.current_user_organization_id()
);
CREATE POLICY "cam_delete_same_org" ON public.client_account_movements FOR DELETE USING (
  organization_id = public.current_user_organization_id()
);
