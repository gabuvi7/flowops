# 📋 Guía de Tipos de Clientes - Prensadora Marquez

**Fecha de Creación**: 10 de Octubre de 2025  
**Última Actualización**: 10 de Octubre de 2025

---

## 🎯 Propósito de este Documento

Este documento define la terminología, lógica y estructura de los tipos de clientes en el sistema. Es **crítico** mantener esta terminología consistente en toda la aplicación.

---

## 📊 Tipos de Clientes en el Negocio

### **1. Particular** (Sin Cuenta Corriente)

**Definición**: Clientes que realizan transacciones rápidas sin seguimiento financiero.

**Características**:

- ❌ No tienen cuenta corriente
- ❌ No se registran en el sistema
- ❌ No tienen balance ARS/USD
- ✅ Ventas rápidas sin seguimiento
- ✅ Boletas sin `client_id` asociado

**Campo en Base de Datos**: `client_type: "particular"`

**Ejemplo de Uso**:

```
Usuario crea boleta → No marca "Cliente con cuenta corriente" → Venta particular
```

---

### **2. No Particular** (Con Cuenta Corriente)

**Definición**: Clientes que tienen seguimiento financiero y cuenta corriente en el sistema.

**Características**:

- ✅ Tienen cuenta corriente
- ✅ Se registran en el sistema de clientes
- ✅ Tienen balance ARS/USD
- ✅ Seguimiento de deuda/crédito
- ✅ Pueden tener documentación (DNI/CUIT)

**Campo en Base de Datos**: `client_type: "empresa"`

**⚠️ IMPORTANTE**: Aunque el campo se llama `"empresa"` en la base de datos (por razones históricas), en la **UI siempre se muestra como "No Particular"**.

**Ejemplo de Uso**:

```
Usuario crea boleta → Marca "Cliente con cuenta corriente" → Crea/selecciona cliente No Particular
```

---

### **3. Especial** (Con Comisión)

**Definición**: Un **flag adicional** que puede aplicarse a clientes "No Particulares" para indicar que tienen un porcentaje de comisión.

**Características**:

- ✅ Es un checkbox adicional (no un tipo separado)
- ✅ Solo aplica a clientes "No Particulares"
- ✅ Tiene un campo `commission_rate` (porcentaje)
- ✅ Se muestra con un badge "Especial" en la UI

**Campos en Base de Datos**:

- `is_special: boolean`
- `commission_rate: number`

**Ejemplo de Uso**:

```
Cliente No Particular + [✓] Cliente especial → Cliente "No Particular Especial" con comisión
```

---

## 🗄️ Estructura de Base de Datos

### **Tabla `clients`**

```sql
CREATE TABLE clients (
  id uuid PRIMARY KEY,
  name varchar NOT NULL,
  client_type varchar NOT NULL CHECK (client_type IN ('particular', 'empresa')),
  document_type varchar CHECK (document_type IN ('DNI', 'CUIT')),
  document_number varchar,
  phone varchar,
  email varchar,
  address text,
  is_special boolean DEFAULT false,
  commission_rate numeric DEFAULT 0,
  current_account_balance_ars numeric DEFAULT 0,
  current_account_balance_usd numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

### **⚠️ IMPORTANTE: Mapeo DB ↔ UI**

| Campo DB      | Valor DB       | Label UI             | Descripción          |
| ------------- | -------------- | -------------------- | -------------------- |
| `client_type` | `"particular"` | **"Particular"**     | Sin cuenta corriente |
| `client_type` | `"empresa"`    | **"No Particular"**  | Con cuenta corriente |
| `is_special`  | `true`         | Badge **"Especial"** | Con comisión         |

---

## 🎨 Terminología en la UI

### **✅ Labels CORRECTOS (Usar SIEMPRE):**

#### **En Filtros:**

```tsx
<SelectItem value="particular">Particulares (sin c.c.)</SelectItem>
<SelectItem value="business">No Particulares (con c.c.)</SelectItem>
<SelectItem value="special">Especiales (con comisión)</SelectItem>
```

#### **En Listas/Tablas:**

```tsx
{
  client.client_type === "empresa" ? "No Particular" : "Particular";
}
```

#### **En Resúmenes:**

```tsx
{totalParticulares} particulares, {totalEmpresas} no particulares
```

#### **En Formularios:**

```tsx
<p className="text-xs text-muted-foreground">
  Este cliente tendrá cuenta corriente (No Particular)
</p>
```

### **❌ Labels INCORRECTOS (NO usar):**

- ❌ "Empresa" (obsoleto)
- ❌ "Empresarial"
- ❌ "Cuenta Corriente" (como tipo)
- ❌ "Business" (en español)

---

## 📝 Flujos de Uso

### **Flujo 1: Venta Particular (Sin Cliente)**

```
1. Usuario crea boleta
2. NO marca "Cliente con cuenta corriente"
3. Completa materiales y guarda
4. Sistema crea boleta con client_id = null
```

**Resultado**: Venta rápida sin seguimiento

---

### **Flujo 2: Cliente No Particular Existente**

```
1. Usuario crea boleta
2. Marca "Cliente con cuenta corriente"
3. Marca "Usar cliente existente"
4. Selecciona cliente de la lista
5. Completa materiales y guarda
6. Sistema crea boleta asociada al cliente
```

**Resultado**: Boleta con seguimiento en cuenta corriente

---

### **Flujo 3: Crear Cliente No Particular Nuevo**

```
1. Usuario crea boleta
2. Marca "Cliente con cuenta corriente"
3. NO marca "Usar cliente existente"
4. Completa formulario de nuevo cliente:
   - Nombre *
   - Tipo de documento (opcional)
   - Número de documento (opcional)
   - Teléfono (opcional)
   - [✓] Cliente especial + % comisión (opcional)
5. Completa materiales y guarda
6. Sistema:
   a. Crea cliente con client_type = "empresa"
   b. Si marcó especial: is_special = true + commission_rate
   c. Crea boleta asociada al cliente
```

**Resultado**: Nuevo cliente No Particular creado y boleta asociada

---

## 🔧 Componentes Afectados

### **Módulo Tickets:**

- ✅ `components/tickets/ticket-form.tsx`
  - Checkbox "Cliente con cuenta corriente"
  - Creación inline de clientes No Particulares
  - Tipo automático: `client_type: "empresa"`

### **Módulo Clientes:**

- ✅ `components/clients/client-filters.tsx`
  - Filtros con terminología correcta
- ✅ `components/clients/client-list.tsx`
  - Badges con labels "No Particular" / "Particular"
- ✅ `components/clients/client-summary.tsx`
  - Estadísticas con terminología correcta
- ✅ `components/clients/client-form.tsx`
  - Lógica interna: determina tipo por `businessName`
  - Si tiene `businessName` → `client_type: "empresa"` (No Particular)
  - Si no tiene → `client_type: "particular"` (Particular)

---

## 🎯 Reglas de Negocio

### **Regla 1: Cuenta Corriente**

- ✅ Solo clientes "No Particulares" tienen cuenta corriente
- ✅ Balance en ARS y USD por separado
- ✅ Se actualiza automáticamente con boletas

### **Regla 2: Comisiones**

- ✅ Solo clientes "No Particulares" pueden ser "Especiales"
- ✅ La comisión se define como porcentaje (0-100)
- ✅ Se muestra con badge "Especial" en la UI

### **Regla 3: Creación desde Boleta**

- ✅ Al marcar "Cliente con cuenta corriente" → Tipo automático "No Particular"
- ✅ No se pregunta el tipo (ya está implícito)
- ✅ Se puede marcar "Cliente especial" opcionalmente

---

## 🚨 Advertencias y Buenas Prácticas

### **⚠️ NO cambiar el campo `client_type` en la BD**

El campo `client_type` tiene valores `"particular"` y `"empresa"`. **NO cambiar estos valores** porque:

- Requeriría migración de base de datos
- Afectaría queries y políticas RLS
- Rompería datos existentes

**Solución**: Mantener los valores DB y solo cambiar los labels en la UI.

### **✅ Siempre mapear en la UI**

Cuando muestres `client_type`, siempre mapea:

```tsx
const typeLabel =
  client.client_type === "empresa" ? "No Particular" : "Particular";
```

### **✅ Documentar cambios**

Si agregas nuevos componentes que muestran tipos de clientes:

1. Usa la terminología de esta guía
2. Mapea `"empresa"` → `"No Particular"`
3. Actualiza esta documentación si es necesario

---

## 📚 Referencias

### **Documentos Relacionados:**

- `propuesta-comercial.txt` - Línea 52: "Diferenciación entre clientes particulares (sin identificación ni cuenta corriente) y no particulares"
- `docs/ANALISIS_PROPUESTA_VS_IMPLEMENTACION.md` - Sección de tipos de clientes
- `types/database.ts` - Tipos TypeScript de la base de datos

### **Archivos de Código Clave:**

- `components/tickets/ticket-form.tsx` - Creación de clientes desde boleta
- `components/clients/*` - Módulo completo de gestión de clientes
- `lib/validations/client.schema.ts` - Validación Zod de clientes
- `hooks/queries/use-clients-query.ts` - Queries y mutations de clientes

---

## 🔄 Historial de Cambios

### **v1.0 - 10 de Octubre de 2025**

- ✅ Creación inicial de la guía
- ✅ Actualización de terminología en todos los componentes
- ✅ Eliminación de selector de tipo redundante en ticket-form
- ✅ Consistencia en filtros, listas y resúmenes
- ✅ Documentación completa del sistema

---

## ✅ Checklist para Nuevos Desarrolladores

Al trabajar con clientes, asegúrate de:

- [ ] Usar "No Particular" en lugar de "Empresa" en la UI
- [ ] Mantener `client_type: "empresa"` en la base de datos
- [ ] Recordar que "Especial" es un flag, no un tipo
- [ ] Siempre mapear los valores al mostrarlos al usuario
- [ ] Seguir la terminología de esta guía
- [ ] Actualizar esta guía si agregas nuevas funcionalidades

---

**Mantenedor**: Sistema de Gestión Prensadora Marquez  
**Contacto**: Documentación interna del proyecto  
**Versión**: 1.0
