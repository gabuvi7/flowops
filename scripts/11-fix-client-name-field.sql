-- Script para corregir el campo name en la tabla clients
-- Fecha: $(date)
-- Descripción: Elimina el campo name redundante y usa solo los campos específicos

-- Primero, verificar que los datos estén correctos en los nuevos campos
SELECT 
  id,
  name,
  first_name,
  last_name,
  business_name,
  person_type,
  CASE 
    WHEN person_type = 'persona_fisica' THEN first_name || ' ' || last_name
    WHEN person_type = 'persona_juridica' THEN business_name
    ELSE name
  END as calculated_name
FROM clients 
WHERE client_type = 'empresa'
ORDER BY created_at DESC
LIMIT 10;

-- Actualizar el campo name con los datos correctos de los campos específicos
UPDATE clients 
SET name = CASE 
  WHEN person_type = 'persona_fisica' AND first_name IS NOT NULL AND last_name IS NOT NULL 
    THEN first_name || ' ' || last_name
  WHEN person_type = 'persona_juridica' AND business_name IS NOT NULL 
    THEN business_name
  ELSE name
END
WHERE client_type = 'empresa';

-- Verificar la actualización
SELECT 
  person_type,
  COUNT(*) as cantidad,
  STRING_AGG(name, ', ') as ejemplos
FROM clients 
WHERE client_type = 'empresa'
GROUP BY person_type
ORDER BY person_type;

-- Opcional: Si quieres eliminar completamente el campo name (NO RECOMENDADO)
-- ALTER TABLE clients DROP COLUMN name;
