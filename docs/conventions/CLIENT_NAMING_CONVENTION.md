# Convención de Nombres de Clientes

## 📋 Resumen

Los clientes **NO** tienen un campo `name`. La estructura depende del `person_type`.

## ✅ Estructura Correcta de Cliente

```typescript
interface Client {
  id: string;
  person_type: "particular" | "persona_fisica" | "persona_juridica";
  first_name?: string | null;      // Solo para persona_fisica
  last_name?: string | null;       // Solo para persona_fisica
  business_name?: string | null;   // Solo para persona_juridica
  // ... otros campos
}
```

## 🎯 Regla de Oro

**NUNCA uses `client.name`**. Siempre usa la función helper centralizada:

```typescript
import { getClientDisplayName } from "@/lib/utils";

// ✅ CORRECTO
const displayName = getClientDisplayName(client);

// ❌ INCORRECTO
const displayName = client.name;  // ¡Este campo no existe!
```

## 📍 Función Helper Centralizada

Ubicación: `/lib/utils.ts`

```typescript
export function getClientDisplayName(client): string {
  if (!client) return "Sin cliente";
  
  if (client.person_type === "persona_fisica") {
    return `${client.first_name || ""} ${client.last_name || ""}`.trim();
  }
  
  if (client.person_type === "persona_juridica") {
    return client.business_name || "Sin nombre";
  }
  
  return "Cliente Particular";
}
```

## 🔍 Lógica de Formateo

| `person_type`       | Display Name                          |
|---------------------|---------------------------------------|
| `persona_fisica`    | "Juan Pérez" (first_name + last_name) |
| `persona_juridica`  | "Pepito S.A." (business_name)         |
| `particular`        | "Cliente Particular"                  |
| `null`/`undefined`  | "Sin cliente"                         |

## 📦 Archivos que Usan la Convención

### ✅ Correctamente Implementados

1. `/lib/utils.ts` - Definición de la función helper
2. `/lib/services/report.service.ts` - Reportes de clientes
3. `/lib/services/dashboard.service.ts` - Dashboard
4. `/hooks/queries/use-clients-query.ts` - Queries de clientes
5. `/components/clients/client-list.tsx` - Lista de clientes
6. `/components/clients/client-management.tsx` - Gestión de clientes
7. `/components/tickets/ticket-list.tsx` - Lista de boletas
8. `/components/tickets/ticket-form.tsx` - Formulario de boletas

## 🚨 Errores Comunes

### ❌ Error 1: Usar `client.name`

```typescript
// ❌ INCORRECTO
<TableCell>{ticket.client?.name || "Sin cliente"}</TableCell>
```

```typescript
// ✅ CORRECTO
import { getClientDisplayName } from "@/lib/utils";
<TableCell>{getClientDisplayName(ticket.client)}</TableCell>
```

### ❌ Error 2: Duplicar la función helper

```typescript
// ❌ INCORRECTO - Función duplicada en cada archivo
function getClientDisplayName(client: Client): string {
  if (client.person_type === "persona_fisica") {
    return `${client.first_name || ""} ${client.last_name || ""}`.trim();
  }
  // ...
}
```

```typescript
// ✅ CORRECTO - Importar desde /lib/utils
import { getClientDisplayName } from "@/lib/utils";
```

### ❌ Error 3: Interface incorrecta

```typescript
// ❌ INCORRECTO
interface Client {
  name: string;  // Este campo no existe
}
```

```typescript
// ✅ CORRECTO
import type { Database } from "@/types/database";
type Client = Database["public"]["Tables"]["clients"]["Row"];

// O si necesitas una interface simplificada:
interface Client {
  person_type: "particular" | "persona_fisica" | "persona_juridica";
  first_name?: string | null;
  last_name?: string | null;
  business_name?: string | null;
}
```

## 🛠️ Cómo Verificar el Código

Buscar usos incorrectos de `client.name`:

```bash
# Buscar referencias a client.name
grep -r "client\.name" --include="*.ts" --include="*.tsx" .

# Buscar funciones duplicadas
grep -r "function getClientDisplayName" --include="*.ts" --include="*.tsx" .
```

## 📝 Checklist para Nuevos Componentes

Cuando crees un nuevo componente que muestre clientes:

- [ ] Importar `getClientDisplayName` desde `/lib/utils`
- [ ] NO crear una función local `getClientDisplayName`
- [ ] NO usar `client.name`
- [ ] Usar el tipo correcto: `Database["public"]["Tables"]["clients"]["Row"]`
- [ ] Manejar el caso `null`/`undefined` (la función helper ya lo hace)

## 🔗 Referencias

- Schema de clientes: `/lib/validations/client.schema.ts`
- Tipos de base de datos: `/types/database.ts`
- Función helper: `/lib/utils.ts`

---

**Última actualización**: 2026-01-30  
**Autor**: Sistema de convenciones del proyecto
