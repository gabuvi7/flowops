# 🎫 Modal de Detalle de Boleta desde Cuenta Corriente

## 🎯 Funcionalidad

Permite visualizar y gestionar boletas directamente desde la vista de cuenta corriente del cliente.

---

## ✨ Características

### **1. Ver Detalle Completo de Boleta**

Al hacer click en el número de boleta en la lista de movimientos de cuenta corriente, se abre un modal con:

#### **Información General:**

- ✅ Número de boleta
- ✅ Tipo (Ingreso/Egreso)
- ✅ Estado (Pagada/Pendiente/Cancelada)
- ✅ Moneda (ARS/USD)
- ✅ Cliente asociado
- ✅ Fecha de creación
- ✅ Fecha de pago (si aplica)
- ✅ Notas adicionales

#### **Detalle de Items:**

- ✅ Material
- ✅ Cantidad
- ✅ Precio unitario
- ✅ Descuento
- ✅ Total por item

#### **Totales:**

- ✅ Subtotal
- ✅ Descuento total
- ✅ **TOTAL**

### **2. Marcar como Pagada**

Si el usuario tiene permiso (`update:tickets`) y la boleta está **pendiente**:

- ✅ Botón "Marcar como Pagada" visible
- ✅ Actualiza el estado de la boleta
- ✅ Registra fecha de pago automática
- ✅ Dispara triggers de cuenta corriente y caja

---

## 🔧 Implementación Técnica

### **Componentes Creados:**

#### **1. `TicketDetailModal`**

**Ubicación:** `components/client-account/ticket-detail-modal.tsx`

**Props:**

```typescript
interface TicketDetailModalProps {
  ticketId: string | null; // ID de la boleta a mostrar
  isOpen: boolean; // Controla si el modal está abierto
  onClose: () => void; // Función para cerrar el modal
  canMarkAsPaid?: boolean; // Permiso para marcar como pagada
}
```

**Características:**

- ✅ Fetch automático de datos al abrir
- ✅ Loading state con spinner
- ✅ Join con `ticket_items` y `materials`
- ✅ Join con `clients` para nombre
- ✅ Badges visuales para estado y tipo
- ✅ Formato de moneda automático
- ✅ Botón condicional según permisos

**Query SQL Ejecutada:**

```sql
SELECT
  tickets.*,
  ticket_items (
    id, material_id, quantity, unit_price,
    discount_percentage, line_total,
    materials (name, unit)
  ),
  clients (name)
FROM tickets
WHERE id = 'ticket-id';
```

---

### **Componentes Modificados:**

#### **2. `ClientAccountList`**

**Ubicación:** `components/client-account/client-account-list.tsx`

**Cambios:**

- ✅ Agregado estado `selectedTicketId` y `isModalOpen`
- ✅ Agregado hook `usePermissions`
- ✅ Número de boleta ahora es un `Button` clickeable
- ✅ Integrado `TicketDetailModal`

**Código del botón:**

```tsx
<Button
  variant="ghost"
  size="sm"
  onClick={() => handleTicketClick(movement.ticket_id)}
  className="h-auto p-1 hover:bg-accent"
>
  <div className="flex items-center gap-1 text-sm">
    <FileText className="w-3 h-3 text-muted-foreground" />
    <span className="font-mono text-primary hover:underline">
      {ticket_number || "Ver boleta"}
    </span>
  </div>
</Button>
```

---

## 🔒 Permisos RBAC

### **Ver Detalle de Boleta:**

- ✅ Todos los usuarios con acceso a cuenta corriente pueden ver el detalle
- ✅ Permiso requerido: `view:clients:account`

### **Marcar como Pagada:**

- ✅ Solo Administradores y Operadores
- ✅ Permiso requerido: `update:tickets`
- ✅ El botón solo aparece si:
  - Usuario tiene permiso `update:tickets`
  - Boleta está en estado `pendiente`

---

## 🎨 Experiencia de Usuario (UX)

### **Flujo Normal:**

1. Usuario entra a cuenta corriente del cliente
2. Ve la lista de movimientos
3. Hace click en un número de boleta
4. Se abre modal con detalle completo
5. (Opcional) Marca como pagada
6. Modal se cierra y lista se actualiza automáticamente

### **Mejoras Visuales:**

- ✅ Hover effect en número de boleta (underline + color primario)
- ✅ Iconos por estado (CheckCircle, Clock, XCircle)
- ✅ Badges de colores para estado y tipo
- ✅ Loading spinner mientras carga
- ✅ Botón verde para "Marcar como Pagada"
- ✅ Layout responsive con scroll en móviles

---

## 🔄 Integración con Triggers

Cuando se marca una boleta como pagada desde el modal:

1. **Se actualiza `tickets`:**

   ```sql
   UPDATE tickets SET
     status = 'pagada',
     payment_date = NOW()
   WHERE id = 'ticket-id';
   ```

2. **Trigger de Cuenta Corriente se ejecuta:**

   - Si había movimiento DÉBITO previo (boleta pendiente)
   - Se crea movimiento CRÉDITO (cliente paga)
   - Balance del cliente se reduce

3. **Trigger de Caja se ejecuta:**

   - Se crea movimiento de INGRESO
   - Efectivo entra a caja

4. **React Query invalida queries:**

   ```typescript
   queryClient.invalidateQueries({ queryKey: ["tickets"] });
   queryClient.invalidateQueries({
     queryKey: ["client-account-movements"],
   });
   queryClient.invalidateQueries({
     queryKey: ["client-account-summary"],
   });
   queryClient.invalidateQueries({ queryKey: ["cash-movements"] });
   ```

5. **UI se actualiza automáticamente:**
   - Modal se cierra
   - Lista de movimientos se recarga
   - Resumen de balance se actualiza
   - Toast de éxito se muestra

---

## 📊 Casos de Uso

### **Caso 1: Consultor Revisando Historial**

**Usuario:** Consultor  
**Permisos:** Solo lectura

**Flujo:**

1. Entra a cuenta corriente del cliente
2. Ve movimiento de débito de hace 1 semana
3. Click en número de boleta
4. Ve detalle completo (qué materiales se vendieron)
5. **NO** ve botón "Marcar como Pagada" (sin permiso)
6. Cierra modal

---

### **Caso 2: Operador Cobrando Deuda**

**Usuario:** Operador  
**Permisos:** Lectura + Escritura

**Flujo:**

1. Cliente llega a pagar boleta pendiente
2. Operador busca al cliente
3. Entra a cuenta corriente
4. Ve boleta pendiente de $50,000
5. Click en número de boleta
6. Verifica que los montos coincidan
7. Click en "Marcar como Pagada"
8. Sistema automáticamente:
   - Registra pago en cuenta corriente (crédito)
   - Registra ingreso en caja
   - Actualiza balance del cliente
9. Toast: "Boleta marcada como pagada exitosamente"
10. Lista se actualiza automáticamente

---

### **Caso 3: Administrador Verificando Transacción**

**Usuario:** Administrador  
**Permisos:** Acceso completo

**Flujo:**

1. Cliente reclama que ya pagó
2. Administrador entra a cuenta corriente
3. Ve 2 movimientos:
   - Débito (venta a crédito)
   - Crédito (pago)
4. Click en débito → ve boleta original
5. Click en crédito → ve que está asociado a la misma boleta
6. Verifica fechas y montos
7. Confirma al cliente que el pago está registrado

---

## 🧪 Testing

### **Test 1: Modal se Abre Correctamente**

```typescript
// Simular click en boleta
await user.click(screen.getByText("EGR000123"));

// Verificar que modal se abre
expect(screen.getByRole("dialog")).toBeInTheDocument();

// Verificar que muestra información
expect(screen.getByText("N° de Boleta")).toBeInTheDocument();
expect(screen.getByText("EGR000123")).toBeInTheDocument();
```

### **Test 2: Botón "Marcar como Pagada" Aparece Solo con Permiso**

```typescript
// Usuario sin permiso
render(<TicketDetailModal canMarkAsPaid={false} />);
expect(screen.queryByText("Marcar como Pagada")).not.toBeInTheDocument();

// Usuario con permiso
render(<TicketDetailModal canMarkAsPaid={true} />);
expect(screen.getByText("Marcar como Pagada")).toBeInTheDocument();
```

### **Test 3: Marcar como Pagada Funciona**

```typescript
// Simular click en "Marcar como Pagada"
await user.click(screen.getByText("Marcar como Pagada"));

// Verificar que mutation se llama
expect(updateTicketMutation.mutateAsync).toHaveBeenCalledWith({
  id: "ticket-id",
  updates: {
    status: "pagada",
    payment_date: expect.any(String),
  },
});

// Verificar que modal se cierra
await waitFor(() => {
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
```

---

## 📚 Archivos Relacionados

### **Nuevos:**

- `components/client-account/ticket-detail-modal.tsx` (**NUEVO**)
- `docs/features/CUENTA_CORRIENTE_MODAL_BOLETA.md` (**NUEVO**)

### **Modificados:**

- `components/client-account/client-account-list.tsx`
- `components/client-account/index.ts`

### **Relacionados:**

- `hooks/queries/use-tickets-query.ts`
- `hooks/queries/use-client-account-query.ts`
- `lib/permissions.ts`
- `scripts/08-client-account-movements.sql`
- `scripts/04-functions-triggers.sql`

---

## ✅ Checklist de Funcionalidades

- [x] Modal de detalle de boleta creado
- [x] Click en número de boleta abre modal
- [x] Muestra información general
- [x] Muestra items con materiales
- [x] Muestra totales
- [x] Integrado con permisos RBAC
- [x] Botón "Marcar como Pagada" condicional
- [x] Actualización automática de queries
- [x] Toast de éxito/error
- [x] Loading state
- [x] Responsive design
- [x] Documentación completa

---

**Fecha de creación:** 2025-10-10  
**Versión:** 1.0  
**Autor:** Sistema de IA
