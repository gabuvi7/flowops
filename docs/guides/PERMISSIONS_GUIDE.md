# 🔐 Guía del Sistema de Permisos

## Índice

1. [Visión General](#visión-general)
2. [Roles del Sistema](#roles-del-sistema)
3. [Permisos por Rol](#permisos-por-rol)
4. [Uso en el Código](#uso-en-el-código)
5. [Seguridad en Supabase](#seguridad-en-supabase)
6. [Ejemplos Prácticos](#ejemplos-prácticos)
7. [Mejores Prácticas](#mejores-prácticas)

---

## Visión General

El sistema implementa **Control de Acceso Basado en Roles (RBAC)** en dos niveles:

1. **Frontend (React)**: Oculta/deshabilita funcionalidades según el rol
2. **Backend (Supabase RLS)**: Restringe acceso real a los datos

> ⚠️ **Importante**: La seguridad en el frontend es solo para UX. La verdadera seguridad está en las políticas RLS de Supabase.

---

## Roles del Sistema

### 1. Administrador 👑

**Acceso**: Completo

- Gestiona usuarios y configuración del sistema
- Ve toda la información financiera y sensible
- Puede crear, editar y eliminar todo
- Acceso a reportes completos

**Uso típico**: Dueño o gerente general del negocio

### 2. Operador 👨‍💼

**Acceso**: Operativo con información financiera

- Realiza operaciones diarias (boletas, clientes, materiales)
- Ve información financiera necesaria para operar (caja, precios)
- **NO** puede gestionar usuarios ni configuración
- **NO** puede ver márgenes de ganancia sensibles

**Uso típico**: Empleado encargado de operaciones diarias

### 3. Consultor 👁️

**Acceso**: Solo lectura básica

- Solo ve información básica no sensible
- **NO** puede crear, editar o eliminar nada
- **NO** ve información financiera (caja, precios, márgenes, saldos)
- **NO** accede a gestión de caja

**Uso típico**: Auditor externo, contador, o consultor temporal

---

## Permisos por Rol

### Tabla Comparativa

| Recurso                    | Administrador | Operador | Consultor   |
| -------------------------- | ------------- | -------- | ----------- |
| **Dashboard**              |
| Ver dashboard              | ✅            | ✅       | ✅          |
| Ver información financiera | ✅            | ✅       | ❌          |
| Ver información sensible   | ✅            | ❌       | ❌          |
| **Clientes**               |
| Ver clientes               | ✅            | ✅       | ✅ (básico) |
| Crear/Editar               | ✅            | ✅       | ❌          |
| Eliminar                   | ✅            | ❌       | ❌          |
| Ver saldos y comisiones    | ✅            | ✅       | ❌          |
| **Materiales**             |
| Ver materiales             | ✅            | ✅       | ✅ (básico) |
| Crear/Editar               | ✅            | ✅       | ❌          |
| Eliminar                   | ✅            | ❌       | ❌          |
| Ver precios de compra      | ✅            | ✅       | ❌          |
| Ver márgenes               | ✅            | ❌       | ❌          |
| **Boletas/Tickets**        |
| Ver boletas                | ✅            | ✅       | ✅ (básico) |
| Crear/Editar               | ✅            | ✅       | ❌          |
| Eliminar                   | ✅            | ❌       | ❌          |
| Ver totales y descuentos   | ✅            | ✅       | ❌          |
| **Caja**                   |
| Ver caja                   | ✅            | ✅       | ❌          |
| Crear movimientos          | ✅            | ✅       | ❌          |
| Ver saldos                 | ✅            | ✅       | ❌          |
| **Reportes**               |
| Ver reportes               | ✅            | ✅       | ✅ (básico) |
| Ver reportes financieros   | ✅            | ✅       | ❌          |
| Exportar                   | ✅            | ❌       | ❌          |
| **Usuarios**               |
| Ver usuarios               | ✅            | ❌       | ❌          |
| Crear/Editar               | ✅            | ❌       | ❌          |
| **Configuración**          |
| Ver/Modificar              | ✅            | ❌       | ❌          |

### Permisos Detallados

```typescript
// Dashboard y Visualización
"view:dashboard"; // Ver página principal
"view:dashboard:financials"; // Ver caja, balances, montos
"view:dashboard:sensitive"; // Ver comisiones, márgenes

// Clientes
"view:clients"; // Ver lista de clientes
"create:clients"; // Crear nuevos clientes
"update:clients"; // Modificar clientes
"delete:clients"; // Eliminar clientes
"view:clients:financials"; // Ver saldos y comisiones

// Materiales
"view:materials"; // Ver lista de materiales
"create:materials"; // Crear nuevos materiales
"update:materials"; // Modificar materiales
"delete:materials"; // Eliminar materiales
"view:materials:prices"; // Ver precios de compra
"view:materials:margins"; // Ver márgenes de ganancia

// Tickets/Boletas
"view:tickets"; // Ver lista de boletas
"create:tickets"; // Crear nuevas boletas
"update:tickets"; // Modificar boletas
"delete:tickets"; // Eliminar boletas
"view:tickets:financials"; // Ver totales y descuentos

// Movimientos de Caja
"view:cash"; // Ver movimientos de caja
"create:cash"; // Crear movimientos
"update:cash"; // Modificar movimientos
"delete:cash"; // Eliminar movimientos
"view:cash:balances"; // Ver saldos de caja

// Reportes
"view:reports"; // Ver reportes básicos
"view:reports:financials"; // Ver reportes financieros
"export:reports"; // Exportar reportes

// Gestión de Usuarios
"view:users"; // Ver lista de usuarios
"create:users"; // Crear usuarios
"update:users"; // Modificar usuarios
"delete:users"; // Eliminar usuarios

// Configuración del Sistema
"view:settings"; // Ver configuración
"update:settings"; // Modificar configuración
```

---

## Uso en el Código

### Hook `usePermissions`

```typescript
import { usePermissions } from "@/hooks/use-permissions";

function MyComponent() {
  const { can, isAdmin, isConsultant } = usePermissions();

  return (
    <div>
      {/* Mostrar solo si tiene permiso */}
      {can("view:dashboard:financials") && <div>Información Financiera</div>}

      {/* Deshabilitar botón si no puede modificar */}
      <Button disabled={!can("create:clients")} onClick={handleCreate}>
        Crear Cliente
      </Button>

      {/* Shortcuts para roles */}
      {isAdmin && <div>Panel de Administración</div>}

      {isConsultant && <Alert>Acceso de solo lectura</Alert>}
    </div>
  );
}
```

### Métodos Disponibles

```typescript
const permissions = usePermissions();

// Verificar un permiso específico
permissions.can("view:clients"); // true/false

// Verificar si tiene alguno de varios permisos
permissions.canAny(["create:clients", "update:clients"]);

// Verificar si tiene todos los permisos
permissions.canAll(["view:clients", "update:clients"]);

// Verificar si puede modificar un recurso
permissions.canModify("clients"); // true/false

// Verificar si es solo lectura
permissions.readOnly("clients"); // true/false

// Shortcuts de roles
permissions.isAdmin; // boolean
permissions.isOperator; // boolean
permissions.isConsultant; // boolean
```

---

## Seguridad en Supabase

### Row Level Security (RLS)

Las políticas RLS en Supabase son la **verdadera seguridad**. El frontend solo mejora la UX.

#### Aplicar Políticas RLS

```sql
-- Ejecutar en Supabase SQL Editor
\i scripts/05-update-rls-consultores.sql
```

#### Ejemplos de Políticas

```sql
-- Solo Administradores y Operadores pueden crear clientes
CREATE POLICY "Solo Admins y Operadores pueden insertar clientes" ON clients
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid()
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );

-- Consultores NO pueden ver movimientos de caja
CREATE POLICY "Solo Admins y Operadores pueden ver cash_movements" ON cash_movements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid()
        AND u.role IN ('Administrador', 'Operador')
        AND u.is_active = true
    )
  );
```

### Verificar Políticas

```sql
-- Ver todas las políticas activas
SELECT schemaname, tablename, policyname, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

---

## Ejemplos Prácticos

### Ejemplo 1: Ocultar Información Financiera

```typescript
function MaterialsList() {
  const { can } = usePermissions();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Stock</TableHead>
          {/* Solo mostrar precios si tiene permiso */}
          {can("view:materials:prices") && (
            <>
              <TableHead>Precio Compra</TableHead>
              <TableHead>Precio Venta</TableHead>
            </>
          )}
          {/* Solo mostrar margen para admins */}
          {can("view:materials:margins") && <TableHead>Margen</TableHead>}
        </TableRow>
      </TableHeader>
      {/* ... */}
    </Table>
  );
}
```

### Ejemplo 2: Deshabilitar Acciones

```typescript
function ClientActions({ client }: { client: Client }) {
  const { can } = usePermissions();

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        disabled={!can("update:clients")}
        onClick={() => handleEdit(client)}
      >
        Editar
      </Button>

      <Button
        variant="destructive"
        disabled={!can("delete:clients")}
        onClick={() => handleDelete(client)}
      >
        Eliminar
      </Button>
    </div>
  );
}
```

### Ejemplo 3: Rutas Protegidas

```typescript
function Sidebar() {
  const { can } = usePermissions();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", permission: "view:dashboard" },
    { id: "users", label: "Usuarios", permission: "view:users" },
    { id: "cash", label: "Caja", permission: "view:cash" },
  ];

  return (
    <nav>
      {menuItems.map(
        (item) => can(item.permission) && <NavItem key={item.id} {...item} />
      )}
    </nav>
  );
}
```

### Ejemplo 4: Alerta para Consultores

```typescript
function Dashboard() {
  const { isConsultant, role } = usePermissions();

  return (
    <div>
      {isConsultant && (
        <Alert>
          <EyeOff className="h-4 w-4" />
          <AlertTitle>Acceso Limitado</AlertTitle>
          <AlertDescription>
            Como {role}, tienes acceso de solo lectura a información básica.
          </AlertDescription>
        </Alert>
      )}
      {/* ... resto del contenido ... */}
    </div>
  );
}
```

---

## Mejores Prácticas

### ✅ Hacer

1. **Siempre verificar permisos antes de mostrar acciones**

   ```typescript
   {
     can("delete:clients") && <DeleteButton />;
   }
   ```

2. **Deshabilitar en lugar de ocultar cuando sea apropiado**

   ```typescript
   <Button disabled={!can("create:clients")}>Crear</Button>
   ```

3. **Mostrar feedback al usuario sobre limitaciones**

   ```typescript
   {
     isConsultant && <Alert>Acceso de solo lectura</Alert>;
   }
   ```

4. **Verificar permisos en el backend (RLS policies)**

   - El frontend es solo UX
   - La seguridad real está en Supabase

5. **Usar shortcuts para roles comunes**
   ```typescript
   {
     isAdmin && <AdminPanel />;
   }
   ```

### ❌ Evitar

1. **NO confiar solo en permisos del frontend**

   - Siempre implementar RLS policies

2. **NO hardcodear roles en componentes**

   ```typescript
   // ❌ Evitar
   {
     user.role === "Administrador" && <Panel />;
   }

   // ✅ Mejor
   {
     can("view:settings") && <Panel />;
   }
   ```

3. **NO mostrar errores confusos al usuario**

   - Si algo está deshabilitado, explicar por qué

4. **NO asumir que todos los usuarios tienen los mismos permisos**
   - Siempre verificar antes de mostrar/ejecutar

---

## Agregar Nuevos Permisos

### 1. Definir el Permiso

```typescript
// lib/permissions.ts
export type Permission =
  | "view:dashboard"
  | "view:new_feature"  // ← Nuevo permiso
  | ...
```

### 2. Asignar a Roles

```typescript
// lib/permissions.ts
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  Administrador: [
    "view:new_feature", // ← Asignar a roles
    // ...
  ],
  // ...
};
```

### 3. Usar en Componentes

```typescript
function NewFeature() {
  const { can } = usePermissions();

  if (!can("view:new_feature")) {
    return <div>No tienes acceso a esta funcionalidad</div>;
  }

  return <div>Nueva Funcionalidad</div>;
}
```

### 4. Actualizar RLS Policies (si aplica)

```sql
-- scripts/05-update-rls-consultores.sql
CREATE POLICY "policy_name" ON new_table
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid()
        AND u.role IN ('Administrador', 'Operador')  -- Roles permitidos
        AND u.is_active = true
    )
  );
```

---

## Testing

### Probar como Consultor

1. Crear usuario con rol "Consultor"
2. Iniciar sesión con ese usuario
3. Verificar que:
   - ✅ Ve dashboard sin información financiera
   - ✅ Ve clientes/materiales/boletas (info básica)
   - ❌ No ve tab de "Caja"
   - ❌ No ve tab de "Usuarios"
   - ❌ No ve tab de "Configuración"
   - ❌ No puede crear/editar/eliminar nada
   - ❌ No ve montos, precios, márgenes

### Probar como Operador

1. Crear usuario con rol "Operador"
2. Iniciar sesión con ese usuario
3. Verificar que:
   - ✅ Ve toda la información financiera operativa
   - ✅ Puede crear/editar clientes, materiales, boletas
   - ✅ Puede gestionar caja
   - ❌ No ve tab de "Usuarios"
   - ❌ No ve tab de "Configuración"
   - ❌ No puede eliminar registros

---

## Troubleshooting

### Problema: Usuario no puede ver/modificar datos

**Verificar:**

1. ¿El usuario está activo? (`is_active = true`)
2. ¿El rol del usuario es correcto?
3. ¿Las políticas RLS están aplicadas en Supabase?
4. ¿El frontend tiene los permisos correctos en `lib/permissions.ts`?

```sql
-- Verificar usuario
SELECT id, email, role, is_active FROM users WHERE email = 'usuario@example.com';

-- Verificar políticas
SELECT * FROM pg_policies WHERE tablename = 'clients';
```

### Problema: Consultor ve información que no debería

**Solución:**

1. Verificar que el permiso NO esté en `ROLE_PERMISSIONS.Consultor`
2. Revisar RLS policies en Supabase
3. Limpiar caché del navegador

---

## Referencias

- **Archivo de permisos**: `lib/permissions.ts`
- **Hook de permisos**: `hooks/use-permissions.ts`
- **RLS Policies**: `scripts/05-update-rls-consultores.sql`
- **Ejemplo de uso**: `components/dashboard.tsx`

---

## Resumen

✅ **Tres niveles de seguridad:**

1. Frontend: Oculta/deshabilita UI
2. RLS: Restringe acceso a datos
3. Validación: Verifica permisos antes de acciones

✅ **Tres roles:**

- Administrador: Acceso completo
- Operador: Operaciones + financiero
- Consultor: Solo lectura básica

✅ **Fácil de usar:**

```typescript
const { can } = usePermissions();
{
  can("view:clients") && <ClientsList />;
}
```

✅ **Seguro:**

- RLS policies en Supabase
- No depende solo del frontend
- Verificación en backend

---

¿Preguntas? Consulta la documentación completa en `docs/README.md`
