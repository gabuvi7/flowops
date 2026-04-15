# 💰 Lógica de Balance de Boletas

## 📋 Resumen

El sistema de boletas ahora distingue claramente entre **dinero real circulado** (boletas pagadas) y **dinero pendiente** (boletas por cobrar/pagar).

---

## 🎯 Tarjetas del Dashboard

### **1. Total Boletas** 📄
- Cuenta todas las boletas (ingresos + egresos)
- Muestra el desglose por tipo

**Ejemplo:**
```
Total Boletas: 3
2 ingresos, 1 egreso
```

---

### **2. Total Ventas** 📈
- Solo cuenta **ventas PAGADAS** (egresos con status = "pagada")
- Muestra el dinero que **realmente ingresó**
- Color: Verde

**Lógica:**
```typescript
totalSalesARS = tickets
  .filter(t => 
    t.ticket_type === "egreso" &&
    t.currency === "ARS" &&
    t.status === "pagada"
  )
  .reduce((sum, t) => sum + t.total_amount, 0)
```

---

### **3. Total Compras** 📉
- Solo cuenta **compras PAGADAS** (ingresos con status = "pagada")
- Muestra el dinero que **realmente salió**
- Color: Azul

**Lógica:**
```typescript
totalPurchasesARS = tickets
  .filter(t => 
    t.ticket_type === "ingreso" &&
    t.currency === "ARS" &&
    t.status === "pagada"
  )
  .reduce((sum, t) => sum + t.total_amount, 0)
```

---

### **4. Balance Neto** 💵
- **Ventas Pagadas - Compras Pagadas**
- Refleja el **dinero real que circuló**
- Es el más conservador y realista
- Color: Gris

**Fórmula:**
```
Balance Neto = Total Ventas - Total Compras
```

**Interpretación:**
- ✅ **Positivo** → Ganaste dinero
- ⚠️ **Negativo** → Gastaste más de lo que ingresó
- ⚖️ **Cero** → Equilibrado

**Ejemplo:**
```
Ventas pagadas: $44,752
Compras pagadas: $27,791
Balance Neto: $16,961 ✅
```

---

### **5. Pendiente de Cobro** ⏳
- **Ventas pendientes** (egresos con status = "pendiente")
- Dinero que **te deben** los clientes
- Color: Amarillo/Ámbar

**Lógica:**
```typescript
pendingCollectionARS = tickets
  .filter(t => 
    t.ticket_type === "egreso" &&
    t.currency === "ARS" &&
    t.status === "pendiente"
  )
  .reduce((sum, t) => sum + t.total_amount, 0)
```

**Casos de uso:**
- Ventas a crédito que aún no fueron cobradas
- Clientes que tienen deuda pendiente
- Se refleja en la Cuenta Corriente del Cliente

---

### **6. Pendiente de Pago** ⚠️
- **Compras pendientes** (ingresos con status = "pendiente")
- Dinero que **vos debés** a proveedores
- Color: Rojo

**Lógica:**
```typescript
pendingPaymentARS = tickets
  .filter(t => 
    t.ticket_type === "ingreso" &&
    t.currency === "ARS" &&
    t.status === "pendiente"
  )
  .reduce((sum, t) => sum + t.total_amount, 0)
```

**Casos de uso:**
- Compras a crédito que aún no pagaste
- Deuda con proveedores
- Obligaciones financieras pendientes

---

## 🔄 Flujo de Estados

### **Venta (Egreso)**

```
┌──────────────────────────────────────────────────────────┐
│ Status: "pendiente"                                      │
│ ✅ Aparece en "Pendiente de Cobro"                      │
│ ❌ NO aparece en "Total Ventas"                         │
│ ❌ NO afecta "Balance Neto"                             │
└──────────────────────────────────────────────────────────┘
                         ↓ Usuario marca como pagada
┌──────────────────────────────────────────────────────────┐
│ Status: "pagada"                                         │
│ ❌ Ya NO aparece en "Pendiente de Cobro"                │
│ ✅ Aparece en "Total Ventas"                            │
│ ✅ Afecta "Balance Neto" (suma)                         │
└──────────────────────────────────────────────────────────┘
```

### **Compra (Ingreso)**

```
┌──────────────────────────────────────────────────────────┐
│ Status: "pendiente"                                      │
│ ✅ Aparece en "Pendiente de Pago"                       │
│ ❌ NO aparece en "Total Compras"                        │
│ ❌ NO afecta "Balance Neto"                             │
└──────────────────────────────────────────────────────────┘
                         ↓ Usuario marca como pagada
┌──────────────────────────────────────────────────────────┐
│ Status: "pagada"                                         │
│ ❌ Ya NO aparece en "Pendiente de Pago"                 │
│ ✅ Aparece en "Total Compras"                           │
│ ✅ Afecta "Balance Neto" (resta)                        │
└──────────────────────────────────────────────────────────┘
```

---

## 📊 Ejemplo Completo

### **Situación Inicial:**

| N° Boleta    | Tipo    | Cliente           | Monto      | Estado     |
|--------------|---------|-------------------|------------|------------|
| EGR0000001   | Venta   | Gabriel Uviedo    | $44,752.00 | pendiente  |
| ING00000002  | Compra  | Pepito            | $27,791.45 | pagada     |
| ING00000001  | Compra  | (sin cliente)     | $3,430.00  | cancelada  |

### **Dashboard Resultante:**

```
┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
│ Total Boletas       │ │ Total Ventas        │ │ Total Compras       │
│ 3                   │ │ $0,00               │ │ $27.791,45          │
│ 2 ingresos, 1 egreso│ │ (Pagadas)           │ │ (Pagadas)           │
└─────────────────────┘ └─────────────────────┘ └─────────────────────┘

┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
│ Balance Neto        │ │ Pendiente de Cobro  │ │ Pendiente de Pago   │
│ -$27.791,45         │ │ $44.752,00          │ │ $0,00               │
│ (Dinero real)       │ │ (Por cobrar)        │ │ (Por pagar)         │
└─────────────────────┘ └─────────────────────┘ └─────────────────────┘
```

**Interpretación:**
- ❌ Balance Neto negativo → Gastaste más de lo que cobraste
- ⏳ Tenés $44,752 pendiente de cobro → Cuando lo cobres, estarás positivo
- ✅ No tenés compras pendientes de pago
- 📊 **Balance Proyectado** = -$27,791.45 + $44,752.00 = **$16,960.55**

---

### **Después de cobrar la venta:**

Usuario marca `EGR0000001` como "pagada":

```
┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
│ Total Boletas       │ │ Total Ventas        │ │ Total Compras       │
│ 3                   │ │ $44.752,00 ✅       │ │ $27.791,45          │
│ 2 ingresos, 1 egreso│ │ (Pagadas)           │ │ (Pagadas)           │
└─────────────────────┘ └─────────────────────┘ └─────────────────────┘

┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
│ Balance Neto        │ │ Pendiente de Cobro  │ │ Pendiente de Pago   │
│ $16.960,55 ✅       │ │ $0,00               │ │ $0,00               │
│ (Dinero real)       │ │ (Por cobrar)        │ │ (Por pagar)         │
└─────────────────────┘ └─────────────────────┘ └─────────────────────┘
```

---

## 🎨 Diseño Responsivo

### **Desktop (≥1024px):**
```
┌─────┐ ┌─────┐ ┌─────┐
│  1  │ │  2  │ │  3  │
└─────┘ └─────┘ └─────┘
┌─────┐ ┌─────┐ ┌─────┐
│  4  │ │  5  │ │  6  │
└─────┘ └─────┘ └─────┘
```
3 columnas (Grid: `grid-cols-3`)

### **Tablet (≥768px):**
```
┌─────┐ ┌─────┐
│  1  │ │  2  │
└─────┘ └─────┘
┌─────┐ ┌─────┐
│  3  │ │  4  │
└─────┘ └─────┘
┌─────┐ ┌─────┐
│  5  │ │  6  │
└─────┘ └─────┘
```
2 columnas (Grid: `md:grid-cols-2`)

### **Mobile (<768px):**
```
┌─────┐
│  1  │
└─────┘
┌─────┐
│  2  │
└─────┘
┌─────┐
│  3  │
└─────┘
... etc
```
1 columna (Grid: `grid-cols-1`)

---

## 🔐 Permisos

Solo usuarios con el permiso `view:tickets:financials` pueden ver estas tarjetas.

**Roles que lo tienen:**
- ✅ Administrador
- ✅ Operador
- ❌ Consultor

---

## 📂 Archivos Modificados

1. **`lib/services/ticket.service.ts`**
   - Función `calculateTicketStats()` actualizada
   - Añadidos cálculos de pendientes

2. **`components/tickets/ticket-summary.tsx`**
   - 6 tarjetas en lugar de 4
   - Grid responsive 3 columnas (desktop)
   - Iconos actualizados
   - Colores por tipo de indicador

3. **`components/tickets/ticket-management.tsx`**
   - Pasar nuevos props al componente `TicketSummary`

---

## 🚨 Consideraciones Importantes

### **Boletas Canceladas**
- ❌ NO cuentan en ningún cálculo
- No afectan Balance Neto
- No aparecen en pendientes

### **Boletas sin Cliente**
- Se cuentan en estadísticas generales
- NO afectan Cuenta Corriente
- Ejemplo: Compras a proveedores sin registrar

### **Múltiples Monedas**
- Cada tarjeta muestra ARS (principal)
- USD se muestra como texto secundario si existe
- No se hace conversión entre monedas

---

**Última actualización**: 2026-01-30  
**Versión**: 1.0
