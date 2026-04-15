# 📊 Scripts de Base de Datos — FlowOps

Este directorio contiene todos los scripts SQL necesarios para configurar la base de datos en Supabase.

## 🚀 Configuración Rápida (RECOMENDADO)

### Opción 1: Script Consolidado

Ejecuta **SOLO** este archivo en el SQL Editor de Supabase:

```
00-setup-complete.sql
```

Este script incluye **TODO** lo necesario en el orden correcto:

- ✅ Creación de tablas
- ✅ Índices de performance
- ✅ Row Level Security
- ✅ Políticas de seguridad
- ✅ Funciones y triggers
- ✅ Datos iniciales

## 📋 Configuración Manual (Alternativa)

Si prefieres ejecutar paso a paso, usa este orden:

### 1. Tablas Base

```sql
01-create-tables.sql
```

- Crea todas las tablas principales
- Establece relaciones y constraints
- Añade índices para performance

### 2. Seguridad

```sql
02-enable-rls.sql
```

- Habilita Row Level Security
- Crea políticas por rol de usuario
- Configura permisos granulares

### 3. Datos Iniciales

```sql
03-seed-data.sql
```

- Configuraciones del sistema
- Materiales predefinidos con precios
- Datos base para empezar a operar

### 4. Automatización

```sql
04-functions-triggers.sql
```

- Funciones para numeración automática
- Triggers para actualización de stock
- Automatización de movimientos de caja

### 5. Multi-tenant (FlowOps)

Tras tener el esquema completo y RPC de boletas aplicados:

```sql
20-multi-tenant-foundation.sql
```

- Organización por `organization_id`, RLS por tenant y boletas numeradas por org.  
- Detalle: [docs/guides/MULTI_TENANT.md](../docs/guides/MULTI_TENANT.md).

## 🔍 Verificación

Después de ejecutar los scripts, verifica la instalación:

```sql
99-verify-installation.sql
```

Este script te mostrará:

- ✅ Tablas creadas correctamente
- ✅ Materiales insertados
- ✅ Configuraciones del sistema
- ✅ Seguridad habilitada
- ✅ Funciones y triggers activos

## 📁 Estructura de Archivos

```
scripts/
├── README.md                    # Este archivo
├── 00-setup-complete.sql        # 🎯 Script consolidado (USAR ESTE)
├── 01-create-tables.sql         # Creación de tablas
├── 02-enable-rls.sql           # Configuración de seguridad
├── 03-seed-data.sql            # Datos iniciales
├── 04-functions-triggers.sql   # Automatización
├── 20-multi-tenant-foundation.sql # Organizaciones + RLS por tenant
└── 99-verify-installation.sql  # Verificación
```

## 🎯 Recomendación

**Para la mayoría de usuarios**: Usa `00-setup-complete.sql` - es más fácil y confiable.

**Para desarrolladores**: Puedes usar los scripts individuales si necesitas personalizar alguna parte específica.

## 🔧 Próximos Pasos

1. **Ejecutar scripts** en Supabase
2. **Configurar `.env.local`** con tus credenciales
3. **Ejecutar `npm run dev`** para probar la conexión
4. **¡Empezar a usar el sistema!**

---

💡 **Tip**: Si tienes problemas, ejecuta primero `99-verify-installation.sql` para diagnosticar qué falta.
