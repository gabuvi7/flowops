# 🔐 Resumen del Sistema de Permisos

## ✅ Implementación Completa

Se ha implementado un sistema completo de Control de Acceso Basado en Roles (RBAC) que restringe a los consultores y otros roles según sus permisos.

---

## 📋 Lo Que Se Ha Implementado

### 1. Sistema de Permisos (lib/permissions.ts)

- ✅ 30+ permisos granulares definidos
- ✅ 3 roles configurados: Administrador, Operador, Consultor
- ✅ Funciones helper para verificar permisos

### 2. Hook usePermissions (hooks/use-permissions.ts)

- ✅ Hook React para usar en componentes
- ✅ Shortcuts para roles comunes
- ✅ Métodos para verificar permisos

### 3. Frontend Actualizado

- ✅ Dashboard oculta información financiera a consultores
- ✅ Menú lateral filtrado por permisos
- ✅ Alerta visual para consultores
- ✅ Componentes listos para restricciones

### 4. Políticas RLS en Supabase (scripts/05-update-rls-consultores.sql)

- ✅ Restricciones a nivel de base de datos
- ✅ Consultores sin acceso a caja
- ✅ Operadores sin acceso a usuarios/configuración
- ✅ Solo Administradores pueden gestionar usuarios

### 5. Documentación Completa

- ✅ Guía completa de permisos (docs/guides/PERMISSIONS_GUIDE.md)
- ✅ Ejemplos prácticos de uso
- ✅ Tabla comparativa de permisos
- ✅ Mejores prácticas

---

## 🎯 Restricciones por Rol

### Consultor 👁️ (Solo Lectura)

- ✅ **Puede ver**: Dashboard, clientes (básico), materiales (básico), boletas (básico), reportes (básico)
- ❌ **NO puede**: Crear, editar o eliminar nada
- ❌ **NO ve**: Información financiera (caja, precios, montos, saldos, comisiones)
- ❌ **NO accede a**: Caja, usuarios, configuración

### Operador 👨‍💼 (Operaciones Diarias)

- ✅ **Puede**: Crear y editar clientes, materiales, boletas, gestionar caja
- ✅ **Ve**: Toda la información financiera operativa
- ❌ **NO puede**: Gestionar usuarios, eliminar registros, modificar configuración
- ❌ **NO ve**: Márgenes de ganancia sensibles

### Administrador 👑 (Acceso Completo)

- ✅ **Acceso total** a todas las funcionalidades
- ✅ **Gestiona**: Usuarios, configuración, reportes completos
- ✅ **Ve**: Toda la información incluyendo datos sensibles

---

## 🚀 Instrucciones de Uso

### Paso 1: Aplicar Políticas RLS en Supabase (CORREGIDO)

**Importante**: Las políticas RLS son la verdadera seguridad. El frontend solo mejora la UX.

**⚠️ USAR EL SCRIPT CORREGIDO (sin recursión infinita):**

```bash
# Ir a Supabase Dashboard → SQL Editor
# Ejecutar el script CORREGIDO:
scripts/06-fix-rls-recursion.sql
```

Este script corregido:

- ✅ Elimina el error de recursión infinita
- ✅ Crea una función helper `get_user_role()` que evita la recursión
- ✅ Aplica todas las políticas RLS correctamente
- ✅ Funciona inmediatamente sin errores

**❌ NO usar** `scripts/05-update-rls-consultores.sql` (tiene el bug de recursión)

### Paso 2: Verificar Políticas

```sql
-- En Supabase SQL Editor, ejecutar:
SELECT schemaname, tablename, policyname, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

### Paso 3: Testing

#### Probar como Consultor:

1. Crear usuario con rol "Consultor"
2. Iniciar sesión
3. Verificar:
   - ✅ Ve dashboard sin información financiera
   - ✅ Ve alerta "Acceso Limitado"
   - ❌ No ve tabs de Caja, Usuarios, Configuración
   - ❌ No puede crear/editar/eliminar
   - ❌ No ve montos en transacciones

#### Probar como Operador:

1. Crear usuario con rol "Operador"
2. Iniciar sesión
3. Verificar:
   - ✅ Ve información financiera
   - ✅ Puede crear/editar clientes, materiales, boletas
   - ✅ Puede gestionar caja
   - ❌ No ve tab de Usuarios

#### Probar como Administrador:

1. Iniciar sesión con usuario Admin
2. Verificar:
   - ✅ Acceso completo a todo
   - ✅ Ve todos los tabs
   - ✅ Puede hacer todas las acciones

---

## 📝 Uso en Código

### Ejemplo Básico

```typescript
import { usePermissions } from "@/hooks/use-permissions";

function MyComponent() {
  const { can, isConsultant } = usePermissions();

  return (
    <div>
      {/* Ocultar si no tiene permiso */}
      {can("view:dashboard:financials") && <div>Caja: $125,000</div>}

      {/* Deshabilitar botón */}
      <Button disabled={!can("create:clients")} onClick={handleCreate}>
        Crear Cliente
      </Button>

      {/* Alerta para consultores */}
      {isConsultant && <Alert>Acceso de solo lectura</Alert>}
    </div>
  );
}
```

### Ejemplo Avanzado

```typescript
function MaterialsList() {
  const { can } = usePermissions();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Stock</TableHead>
          {/* Columna condicional */}
          {can("view:materials:prices") && <TableHead>Precio</TableHead>}
          {can("view:materials:margins") && <TableHead>Margen</TableHead>}
        </TableRow>
      </TableHeader>
      {/* ... */}
    </Table>
  );
}
```

---

## 🔒 Seguridad en Capas

### Capa 1: Frontend (React)

- **Propósito**: Mejorar UX ocultando opciones no disponibles
- **Implementación**: Hook `usePermissions`
- **Seguridad**: ⚠️ Baja (puede ser bypasseada)

### Capa 2: Backend (Supabase RLS)

- **Propósito**: Verdadera seguridad de datos
- **Implementación**: Políticas SQL
- **Seguridad**: ✅ Alta (no puede ser bypasseada)

> 💡 **Importante**: Siempre implementar AMBAS capas. El frontend es para UX, el backend es para seguridad.

---

## 📚 Documentación

### Guía Completa

- **Archivo**: `docs/guides/PERMISSIONS_GUIDE.md`
- **Contenido**: 400+ líneas de documentación detallada
- **Incluye**: Ejemplos, mejores prácticas, troubleshooting

### Archivos Principales

```
lib/permissions.ts              # Definición de permisos y roles
hooks/use-permissions.ts        # Hook para componentes
scripts/05-update-rls-consultores.sql  # Políticas RLS
docs/guides/PERMISSIONS_GUIDE.md       # Documentación completa
```

### Componentes Actualizados

```
components/dashboard.tsx        # Dashboard con restricciones
app/page.tsx                    # Menú filtrado por permisos
components/auth-provider.tsx    # Ya incluye rol del usuario
```

---

## ⚡ Próximos Pasos

### 1. Aplicar RLS Policies (CRÍTICO)

```bash
# En Supabase Dashboard → SQL Editor
# Ejecutar: scripts/05-update-rls-consultores.sql
```

### 2. Testing Completo

- Crear usuarios de cada rol
- Probar todas las restricciones
- Verificar que RLS funciona

### 3. Actualizar Componentes Restantes

Los componentes principales ya tienen restricciones básicas, pero puedes agregar más:

```typescript
// En cualquier componente:
import { usePermissions } from "@/hooks/use-permissions";

const { can } = usePermissions();

// Usar can() para verificar permisos antes de mostrar/ejecutar
```

### 4. Personalizar Permisos (Opcional)

Si necesitas permisos adicionales:

1. Agregar en `lib/permissions.ts`
2. Asignar a roles en `ROLE_PERMISSIONS`
3. Usar en componentes con `can("nuevo:permiso")`

---

## 🆘 Troubleshooting

### Problema: Error "infinite recursion detected in policy"

**Síntoma:** Al intentar hacer login aparece el error:

```
{code: "42P17", message: "infinite recursion detected in policy for relation \"users\""}
```

**Causa:** Las políticas RLS antiguas causan recursión infinita al consultar la tabla `users` dentro de las políticas de la misma tabla.

**Solución:**

1. **Ir a Supabase Dashboard → SQL Editor**

2. **Ejecutar el script corregido:**

   ```sql
   -- Copiar y pegar todo el contenido de:
   scripts/06-fix-rls-recursion.sql
   ```

3. **Verificar que se creó la función:**

   ```sql
   SELECT proname FROM pg_proc WHERE proname = 'get_user_role';
   -- Debe devolver: get_user_role
   ```

4. **Reiniciar la app** y probar el login nuevamente

Este script:

- ✅ Elimina todas las políticas viejas
- ✅ Crea una función helper `get_user_role()` que evita recursión
- ✅ Crea políticas nuevas sin recursión
- ✅ Mantiene todas las restricciones de seguridad

---

### Problema: Usuario no puede acceder a algo que debería

1. Verificar rol del usuario:

   ```sql
   SELECT email, role, is_active FROM users WHERE email = 'usuario@example.com';
   ```

2. Verificar permisos del rol:

   ```typescript
   // En lib/permissions.ts
   // Ver ROLE_PERMISSIONS[role]
   ```

3. Verificar políticas RLS:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'nombre_tabla';
   ```

### Problema: Consultor ve información que no debería

1. Verificar que las políticas RLS están aplicadas
2. Verificar que el componente usa `can()` correctamente
3. Limpiar caché del navegador

### Problema: Frontend permite pero Supabase rechaza

- **Causa**: Políticas RLS no aplicadas o incorrectas
- **Solución**: Ejecutar `scripts/05-update-rls-consultores.sql`

---

## ✅ Checklist de Verificación

- [ ] Políticas RLS aplicadas en Supabase
- [ ] Testing con usuario Consultor
- [ ] Testing con usuario Operador
- [ ] Testing con usuario Administrador
- [ ] Dashboard oculta información sensible a consultores
- [ ] Menú lateral filtra tabs según rol
- [ ] Botones deshabilitados según permisos
- [ ] Supabase rechaza operaciones no permitidas

---

## 📞 Recursos Adicionales

- **Guía completa**: `docs/guides/PERMISSIONS_GUIDE.md`
- **Documentación principal**: `docs/README.md`
- **Código de permisos**: `lib/permissions.ts`
- **Hook de permisos**: `hooks/use-permissions.ts`
- **RLS Policies**: `scripts/05-update-rls-consultores.sql`

---

**¡Sistema de permisos listo para usar!** 🎉

Consulta la documentación completa para más detalles y ejemplos.
