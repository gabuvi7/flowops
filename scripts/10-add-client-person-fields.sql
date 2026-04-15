-- Script para agregar campos de persona física/jurídica a la tabla clients
-- Fecha: $(date)
-- Descripción: Agrega campos para distinguir entre persona física y jurídica

-- Agregar nuevos campos
ALTER TABLE clients 
ADD COLUMN first_name VARCHAR(100),
ADD COLUMN last_name VARCHAR(100),
ADD COLUMN business_name VARCHAR(200),
ADD COLUMN person_type VARCHAR(20) DEFAULT 'persona_fisica';

-- Migrar datos existentes basándose en el nombre
-- Si el nombre tiene espacios, es persona física
-- Si el nombre no tiene espacios, es persona jurídica
UPDATE clients 
SET 
  person_type = CASE 
    WHEN name LIKE '% %' THEN 'persona_fisica'
    ELSE 'persona_juridica'
  END,
  first_name = CASE 
    WHEN name LIKE '% %' THEN SPLIT_PART(name, ' ', 1)
    ELSE NULL
  END,
  last_name = CASE 
    WHEN name LIKE '% %' THEN SUBSTRING(name FROM POSITION(' ' IN name) + 1)
    ELSE NULL
  END,
  business_name = CASE 
    WHEN name NOT LIKE '% %' THEN name
    ELSE NULL
  END
WHERE client_type = 'empresa';

-- Los clientes 'particular' se mantienen como están
UPDATE clients 
SET person_type = 'particular'
WHERE client_type = 'particular';

-- Agregar constraint para person_type
ALTER TABLE clients 
ADD CONSTRAINT check_person_type 
CHECK (person_type IN ('particular', 'persona_fisica', 'persona_juridica'));

-- Agregar comentarios a las columnas
COMMENT ON COLUMN clients.first_name IS 'Nombre de la persona física';
COMMENT ON COLUMN clients.last_name IS 'Apellido de la persona física';
COMMENT ON COLUMN clients.business_name IS 'Razón social de la persona jurídica';
COMMENT ON COLUMN clients.person_type IS 'Tipo de persona: particular, persona_fisica, persona_juridica';

-- Verificar la migración
SELECT 
  person_type,
  COUNT(*) as cantidad,
  CASE 
    WHEN person_type = 'persona_fisica' THEN 'Nombres: ' || STRING_AGG(first_name || ' ' || last_name, ', ')
    WHEN person_type = 'persona_juridica' THEN 'Empresas: ' || STRING_AGG(business_name, ', ')
    ELSE 'Particulares: ' || STRING_AGG(name, ', ')
  END as ejemplos
FROM clients 
GROUP BY person_type
ORDER BY person_type;
