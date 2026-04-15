-- Permitir varios usuarios con el mismo nombre completo.
-- El identificador único debe ser el email (como en scripts/01-create-tables.sql).
-- Ejecutar en el SQL Editor de Supabase si la creación de usuarios falla por nombre duplicado.

-- 1) Eliminar restricciones UNIQUE que incluyan solo la columna full_name
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    WHERE c.conrelid = 'public.users'::regclass
      AND c.contype = 'u'
      AND array_length(c.conkey, 1) = 1
      AND EXISTS (
        SELECT 1
        FROM pg_attribute a
        WHERE a.attrelid = c.conrelid
          AND a.attnum = c.conkey[1]
          AND NOT a.attisdropped
          AND a.attname = 'full_name'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.users DROP CONSTRAINT %I', r.conname);
  END LOOP;
END $$;

-- 2) Eliminar índices UNIQUE (CREATE UNIQUE INDEX) que referencien full_name
DO $$
DECLARE
  idx RECORD;
BEGIN
  FOR idx IN
    SELECT indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'users'
      AND indexdef ILIKE '%UNIQUE%'
      AND indexdef ILIKE '%full_name%'
      AND indexname NOT LIKE '%_pkey'
  LOOP
    EXECUTE format('DROP INDEX IF EXISTS public.%I', idx.indexname);
  END LOOP;
END $$;
