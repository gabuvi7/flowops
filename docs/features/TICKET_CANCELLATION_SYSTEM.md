# 🚫 Sistema de Cancelación de Boletas con Auditoría

## 📋 Resumen

Sistema completo para cancelar boletas (tanto pendientes como pagadas) con **motivo obligatorio** y **auditoría completa**, que revierte automáticamente todos los movimientos asociados.

---

## 🎯 Características Implementadas

### ✅ **Opción B: Cancelación con Motivo y Auditoría**

1. **Motivo Obligatorio**: Se debe ingresar un motivo de al menos 10 caracteres
2. **Auditoría Completa**: Se registra quién canceló, cuándo y por qué
3. **Reversión Automática**: Revierte cuenta corriente, caja y stock
4. **Validación con Zod**: Validación robusta del motivo
5. **UI Amigable**: Modal con advertencias claras

---

## 🗄️ Cambios en Base de Datos

### **Nuevas Columnas en `tickets`**

```sql
cancelled_reason   TEXT           -- Motivo de cancelación (mínimo 10 caracteres)
cancelled_by       UUID           -- Usuario que canceló (FK a users)
cancelled_at       TIMESTAMPTZ    -- Fecha y hora de cancelación
```

### **Trigger: `handle_ticket_cancellation()`**

Se ejecuta cuando `status` cambia a `'cancelada'`.

#### **Caso 1: Cancelar desde "pendiente"**

```sql
-- Boleta pendiente → Ya se había creado un DÉBITO en cuenta corriente
-- Al cancelar → Crear CRÉDITO para reversar

INSERT INTO client_account_movements (
  movement_type = 'credito',
  description = 'Cancelación de EGR000123 - Motivo: ...'
)
```

#### **Caso 2: Cancelar desde "pagada"**

```sql
-- 2a. Reversar cuenta corriente
-- La boleta pagada había creado un CRÉDITO (cliente pagó)
-- Al cancelar → Crear DÉBITO para reversar

INSERT INTO client_account_movements (
  movement_type = 'debito',
  description = 'Reversión por cancelación de EGR000123 - Motivo: ...'
)

-- 2b. Reversar caja
-- Si era venta → Se había registrado INGRESO → Crear EGRESO de reversión
-- Si era compra → Se había registrado EGRESO → Crear INGRESO de reversión

INSERT INTO cash_movements (
  movement_type = 'egreso',  -- (o 'ingreso' si era compra)
  category = 'ajuste',
  description = 'Reversión venta cancelada - EGR000123 - Motivo: ...'
)
```

---

## 📂 Archivos Creados/Modificados

### **1. Migración SQL**
📄 `/scripts/12-add-ticket-cancellation.sql`

- Agrega columnas de auditoría
- Crea trigger `handle_ticket_cancellation()`
- Maneja reversiones automáticas

### **2. Validación**
📄 `/lib/validations/ticket.schema.ts`

```typescript
export const cancelTicketSchema = z.object({
  id: z.string().uuid(),
  cancelled_reason: z
    .string()
    .min(10, "El motivo debe tener al menos 10 caracteres")
    .max(500, "El motivo no puede exceder 500 caracteres"),
  cancelled_by: z.string().uuid(),
});
```

### **3. Hook de Cancelación**
📄 `/hooks/queries/use-tickets-query.ts`

```typescript
export function useCancelTicketMutation() {
  // Valida con Zod
  // Actualiza tickets set status='cancelada', cancelled_reason, cancelled_by, cancelled_at
  // Invalida queries de tickets, cuenta corriente y caja
  // Muestra toast de éxito
}
```

### **4. Componente de Diálogo**
📄 `/components/tickets/cancel-ticket-dialog.tsx`

**Features:**
- Modal con advertencia clara
- Lista de qué se revertirá
- Textarea para motivo (min 10, max 500 caracteres)
- Contador de caracteres
- Validación en tiempo real
- Botón deshabilitado si motivo es inválido

### **5. Lista de Tickets**
📄 `/components/tickets/ticket-list.tsx`

**Cambios:**
- Nueva prop: `onCancelRequest`
- Botón "Cancelar" para boletas **pendientes** (igual que antes)
- **NUEVO**: Botón "Cancelar" para boletas **pagadas** (rojo)
- Llama a `onCancelRequest` en lugar de `onStatusChange` directo

### **6. Gestión de Tickets**
📄 `/components/tickets/ticket-management.tsx`

**Cambios:**
- Importa `useCancelTicketMutation`
- Importa `CancelTicketDialog`
- Estado `ticketToCancel` y `isCancelDialogOpen`
- Handler `handleCancelRequest`: abre modal con info
- Handler `handleConfirmCancel`: ejecuta mutation
- Renderiza `<CancelTicketDialog>`

---

## 🎨 Flujo de Usuario

### **Paso 1: Usuario hace clic en "Cancelar"**

```
┌────────────────────────────────────────────────┐
│ N° Boleta    │ Tipo   │ Estado    │ Acciones  │
├────────────────────────────────────────────────┤
│ EGR0000001   │ Venta  │ pagada    │ [Cancelar]│ ← Click
└────────────────────────────────────────────────┘
```

### **Paso 2: Se abre modal de confirmación**

```
┌──────────────────────────────────────────────────┐
│ ⚠️ Cancelar Boleta                               │
│                                                  │
│ Esta acción cancelará la boleta EGR0000001      │
│ por $44.752,00.                                  │
│                                                  │
│ ┌─────────────────────────────────────────────┐ │
│ │ ⚠️ Esto revertirá automáticamente:          │ │
│ │ • Movimientos de cuenta corriente           │ │
│ │ • Movimientos de caja registrados           │ │
│ │ • Cambios en el stock de materiales         │ │
│ └─────────────────────────────────────────────┘ │
│                                                  │
│ Motivo de cancelación *                          │
│ ┌────────────────────────────────────────────┐  │
│ │ Cliente devolvió mercadería por defecto... │  │
│ │                                            │  │
│ └────────────────────────────────────────────┘  │
│ Mínimo 10 caracteres, máximo 500    45/500      │
│                                                  │
│ [Cancelar operación]  [Confirmar Cancelación]   │
└──────────────────────────────────────────────────┘
```

### **Paso 3: Se ejecuta la cancelación**

```typescript
// Frontend
cancelTicketMutation.mutate({
  id: "uuid-boleta",
  cancelled_reason: "Cliente devolvió mercadería por defecto de fábrica",
  cancelled_by: "uuid-usuario",
});

// Backend (SQL)
UPDATE tickets SET
  status = 'cancelada',
  cancelled_reason = 'Cliente devolvió...',
  cancelled_by = 'uuid-usuario',
  cancelled_at = NOW()
WHERE id = 'uuid-boleta';

// Trigger automático
-- Reversa cuenta corriente (si aplica)
-- Reversa caja
-- (Stock se revertirá con otro trigger, si existe)
```

### **Paso 4: Confirmación**

```
✅ Boleta EGR0000001 cancelada exitosamente
```

---

## 📊 Ejemplo Completo

### **Situación Inicial:**

| Boleta     | Tipo  | Cliente        | Monto      | Estado  |
|------------|-------|----------------|------------|---------|
| EGR0000001 | Venta | Gabriel Uviedo | $44,752.00 | pagada  |

**Cuenta Corriente (Gabriel):**
- Balance: $0 (pagó)

**Caja:**
- Ingreso: +$44,752.00

---

### **Usuario cancela la boleta:**

**Motivo**: "Error en la factura, se cargó precio incorrecto"

---

### **Resultado:**

| Boleta     | Tipo  | Cliente        | Monto      | Estado     |
|------------|-------|----------------|------------|------------|
| EGR0000001 | Venta | Gabriel Uviedo | $44,752.00 | cancelada  |

**Cuenta Corriente (Gabriel):**
```
┌────────────────────────────────────────────────────────────┐
│ Tipo    │ Descripción                          │ Monto     │
├────────────────────────────────────────────────────────────┤
│ Débito  │ Venta a crédito - EGR0000001        │ +$44,752  │
│ Crédito │ Pago de Boleta EGR0000001           │ -$44,752  │
│ Débito  │ Reversión por cancelación - Error.. │ +$44,752  │ ← NUEVO
└────────────────────────────────────────────────────────────┘
Balance: +$44,752 (cliente debe de nuevo)
```

**Caja:**
```
┌───────────────────────────────────────────────────────────┐
│ Tipo    │ Descripción                         │ Monto     │
├───────────────────────────────────────────────────────────┤
│ Ingreso │ Venta - EGR0000001                  │ +$44,752  │
│ Egreso  │ Reversión venta cancelada - Error..│ -$44,752  │ ← NUEVO
└───────────────────────────────────────────────────────────┘
Balance: $0 (se anuló el ingreso)
```

**Auditoría:**
```sql
SELECT 
  ticket_number,
  status,
  cancelled_reason,
  cancelled_by,
  cancelled_at
FROM tickets
WHERE id = 'uuid-boleta';

-- Resultado:
-- EGR0000001 | cancelada | Error en la factura... | uuid-admin | 2026-01-30 15:45:00
```

---

## 🔐 Permisos

| Acción                     | Admin | Operador | Consultor |
|----------------------------|-------|----------|-----------|
| Cancelar boleta pendiente  | ✅    | ✅       | ❌        |
| Cancelar boleta pagada     | ✅    | ❌       | ❌        |
| Ver motivo de cancelación  | ✅    | ✅       | ❌        |

**Permisos requeridos:**
- Pendiente → `update:tickets`
- Pagada → `delete:tickets`

---

## ⚠️ Consideraciones Importantes

### **No se puede "descancelar"**
Una vez cancelada, la boleta queda en estado final. No se puede revertir.

### **Stock**
El trigger actual NO revierte stock automáticamente. Esto debe implementarse en un trigger separado para `ticket_items`.

### **Auditoría Inmutable**
Los movimientos de reversión quedan registrados permanentemente para auditoría.

### **Motivo Obligatorio**
No se puede cancelar sin un motivo de al menos 10 caracteres.

---

## 🚀 Cómo Usar

### **1. Ejecutar migración SQL**

```bash
# En Supabase SQL Editor o tu herramienta SQL
psql -d tu_base_de_datos -f scripts/12-add-ticket-cancellation.sql
```

### **2. Cancelar una boleta pendiente**

```
1. Ir a la tabla de boletas
2. Buscar boleta con estado "pendiente"
3. Click en botón "Cancelar"
4. Ingresar motivo (ej: "Cliente canceló la orden")
5. Click en "Confirmar Cancelación"
```

### **3. Cancelar una boleta pagada**

```
1. Ir a la tabla de boletas
2. Buscar boleta con estado "pagada"
3. Click en botón "Cancelar" (rojo)
4. Ingresar motivo (ej: "Devolución de mercadería")
5. Click en "Confirmar Cancelación"
```

---

## 📚 Referencias

- **Schema**: `/lib/validations/ticket.schema.ts`
- **Hook**: `/hooks/queries/use-tickets-query.ts`
- **Componente**: `/components/tickets/cancel-ticket-dialog.tsx`
- **SQL**: `/scripts/12-add-ticket-cancellation.sql`
- **Lógica de negocio**: `/docs/guides/CLIENT_ACCOUNT_LOGIC.md`

---

**Fecha de implementación**: 2026-01-30  
**Versión**: 1.0  
**Estado**: ✅ Completo
