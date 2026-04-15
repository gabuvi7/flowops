# 🔄 Cuenta Corriente vs. Caja - Diferencias y Relación

## 🎯 Objetivo

Este documento explica la diferencia entre los movimientos de **Cuenta Corriente de Clientes** y los movimientos de **Caja**, y cómo se relacionan con las boletas.

---

## 📊 Conceptos Clave

### **Cuenta Corriente de Clientes (`client_account_movements`)**

- **¿Qué registra?** → **Deudas y créditos del cliente** (no efectivo real)
- **Propósito** → Llevar registro de quién debe a quién
- **Afecta** → Balance del cliente (adeuda o tiene crédito)

### **Caja (`cash_movements`)**

- **¿Qué registra?** → **Flujo de efectivo REAL** (entrada y salida de dinero)
- **Propósito** → Llevar registro de dinero físico/digital en caja
- **Afecta** → Balance de caja (efectivo disponible)

---

## 🔑 Diferencias Fundamentales

| **Aspecto**              | **Cuenta Corriente**                    | **Caja**                                   |
| ------------------------ | --------------------------------------- | ------------------------------------------ |
| **¿Qué mide?**           | Deuda del cliente                       | Efectivo en caja                           |
| **¿Cuándo se registra?** | Al crear boleta a crédito (pendiente)   | Al pagar boleta (efectivo cambia de manos) |
| **¿Afecta efectivo?**    | ❌ NO (es contable, no físico)          | ✅ SÍ (es efectivo real)                   |
| **Solo para clientes?**  | ✅ SÍ (solo clientes "No Particulares") | ❌ NO (todos los movimientos de efectivo)  |
| **Boletas de compra?**   | ❌ NO afecta (es nuestra deuda)         | ✅ SÍ (sale efectivo de caja)              |

---

## 🔄 Flujos Completos

### **CASO 1: Venta a Crédito (Boleta Pendiente)**

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Usuario crea boleta de VENTA (egreso) → Status: "pendiente"    │
│    Cliente: Juan Pérez (No Particular - con cuenta corriente)      │
│    Monto: $10,000 ARS                                               │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 📋 CUENTA CORRIENTE                                                 │
│ ✅ Se crea movimiento DÉBITO                                        │
│    - Tipo: débito                                                   │
│    - Monto: +$10,000                                                │
│    - Balance cliente: $10,000 (debe)                               │
│    - Descripción: "Venta a crédito - Boleta #EGR000123"           │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 💰 CAJA                                                             │
│ ❌ NO se crea movimiento                                            │
│    Razón: El cliente aún no pagó, no hay efectivo                  │
└─────────────────────────────────────────────────────────────────────┘

══════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────┐
│ 2. Cliente paga → Usuario marca boleta como "pagada"              │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 📋 CUENTA CORRIENTE                                                 │
│ ✅ Se crea movimiento CRÉDITO                                       │
│    - Tipo: crédito                                                  │
│    - Monto: -$10,000                                                │
│    - Balance cliente: $0 (sin deuda)                               │
│    - Descripción: "Pago de Boleta #EGR000123"                      │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 💰 CAJA                                                             │
│ ✅ Se crea movimiento INGRESO                                       │
│    - Tipo: ingreso                                                  │
│    - Monto: +$10,000                                                │
│    - Categoría: "Venta de materiales"                              │
│    - Descripción: "Movimiento automático por boleta #EGR000123"    │
│    - Efectivo en caja: +$10,000                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Resumen:**

- ✅ Cuenta Corriente: 2 movimientos (débito + crédito)
- ✅ Caja: 1 movimiento (ingreso al pagar)

---

### **CASO 2: Venta de Contado (Boleta Pagada Directo)**

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Usuario crea boleta de VENTA (egreso) → Status: "pagada"       │
│    Cliente: María López (Particular - sin cuenta corriente)        │
│    Monto: $5,000 ARS                                                │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 📋 CUENTA CORRIENTE                                                 │
│ ❌ NO se crea movimiento                                            │
│    Razón: Cliente pagó de contado, no hay deuda                    │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 💰 CAJA                                                             │
│ ✅ Se crea movimiento INGRESO                                       │
│    - Tipo: ingreso                                                  │
│    - Monto: +$5,000                                                 │
│    - Categoría: "Venta de materiales"                              │
│    - Descripción: "Pago de contado - Boleta #EGR000124"            │
│    - Efectivo en caja: +$5,000                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Resumen:**

- ❌ Cuenta Corriente: 0 movimientos (no hay deuda)
- ✅ Caja: 1 movimiento (ingreso inmediato)

---

### **CASO 3: Compra de Materiales (Pagada)**

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Usuario crea boleta de COMPRA (ingreso) → Status: "pagada"     │
│    Proveedor: (sin cliente asociado)                                │
│    Monto: $20,000 ARS                                               │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 📋 CUENTA CORRIENTE                                                 │
│ ❌ NO se crea movimiento                                            │
│    Razón: Boletas de COMPRA no afectan cuenta corriente de clientes│
│    (Es nuestra deuda con proveedores, no del cliente)              │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 💰 CAJA                                                             │
│ ✅ Se crea movimiento EGRESO                                        │
│    - Tipo: egreso                                                   │
│    - Monto: -$20,000                                                │
│    - Categoría: "Compra de materiales"                             │
│    - Descripción: "Pago de contado - Boleta #ING000050"            │
│    - Efectivo en caja: -$20,000                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Resumen:**

- ❌ Cuenta Corriente: 0 movimientos (compra no afecta clientes)
- ✅ Caja: 1 movimiento (egreso de efectivo)

---

### **CASO 4: Pago Manual de Cliente**

```
┌─────────────────────────────────────────────────────────────────────┐
│ 1. Usuario registra pago manual desde UI                           │
│    Cliente: Juan Pérez                                              │
│    Monto: $3,000 ARS                                                │
│    Descripción: "Pago en efectivo"                                  │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 📋 CUENTA CORRIENTE                                                 │
│ ✅ Se crea movimiento CRÉDITO                                       │
│    - Tipo: crédito                                                  │
│    - Monto: -$3,000                                                 │
│    - Balance cliente: -$3,000 (a favor del cliente)               │
│    - Descripción: "Pago en efectivo"                               │
│    - ticket_id: NULL (no asociado a boleta)                        │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│ 💰 CAJA                                                             │
│ ⚠️ DEBE ser registrado MANUALMENTE por el usuario                  │
│    (No hay automatización para pagos sin boleta)                    │
│    - Tipo: ingreso                                                  │
│    - Categoría: "Cobro de cliente"                                 │
│    - Descripción: "Pago cliente Juan Pérez"                        │
│    - Efectivo en caja: +$3,000                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Resumen:**

- ✅ Cuenta Corriente: 1 movimiento (crédito automático)
- ⚠️ Caja: Debe registrarse manualmente

---

## 📋 Tabla Resumen de Triggers

| **Evento**                                  | **Cuenta Corriente** | **Caja**       | **Notas**                          |
| ------------------------------------------- | -------------------- | -------------- | ---------------------------------- |
| Crear boleta VENTA pendiente + cliente      | ✅ DÉBITO (+)        | ❌ NO          | Cliente debe, pero no hay efectivo |
| Crear boleta VENTA pagada + cliente         | ❌ NO                | ✅ INGRESO (+) | Venta de contado                   |
| Crear boleta VENTA pagada sin cliente       | ❌ NO                | ✅ INGRESO (+) | Venta a "Particular"               |
| Marcar boleta VENTA como pagada + cliente   | ✅ CRÉDITO (-)       | ✅ INGRESO (+) | Cliente pagó boleta a crédito      |
| Marcar boleta VENTA como pagada sin cliente | ❌ NO                | ✅ INGRESO (+) | -                                  |
| Crear boleta COMPRA pagada                  | ❌ NO                | ✅ EGRESO (-)  | Sale efectivo                      |
| Marcar boleta COMPRA como pagada            | ❌ NO                | ✅ EGRESO (-)  | Sale efectivo                      |
| Pago manual de cliente (UI)                 | ✅ CRÉDITO (-)       | ⚠️ MANUAL      | Usuario debe registrar en caja     |

---

## 🔧 Implementación Técnica

### **Triggers de Cuenta Corriente**

**Archivo:** `scripts/08-client-account-movements.sql`

**Trigger:** `create_client_account_movement`

**Cuándo se ejecuta:**

- `AFTER INSERT ON tickets` (boleta nueva pendiente con cliente)
- `AFTER UPDATE ON tickets` (cambio de status con cliente)

**Condiciones:**

- Solo boletas de tipo `egreso` (venta)
- Solo si tiene `client_id` asociado
- Solo clientes "No Particulares"

---

### **Triggers de Caja**

**Archivo:** `scripts/04-functions-triggers.sql`

**Trigger:** `create_cash_movement_on_payment`

**Cuándo se ejecuta:**

- `AFTER INSERT ON tickets` (boleta nueva pagada)
- `AFTER UPDATE ON tickets` (cambio de status a pagada)

**Condiciones:**

- `TG_OP = 'INSERT' AND NEW.status = 'pagada'` (venta de contado)
- `TG_OP = 'UPDATE' AND OLD.status != 'pagada' AND NEW.status = 'pagada'` (pago posterior)

**Lógica:**

```sql
-- Si boleta de COMPRA (ingreso) → SALE dinero de caja (egreso)
-- Si boleta de VENTA (egreso) → ENTRA dinero a caja (ingreso)
CASE WHEN NEW.ticket_type = 'ingreso' THEN 'egreso' ELSE 'ingreso' END
```

---

## 🎯 Casos de Uso Reales

### **Ejemplo Real 1: Venta a Crédito**

**Situación:** Cliente compra chatarra por $100,000, se le da 30 días para pagar.

**Paso 1 - Crear Boleta:**

```
Boleta: #EGR000200
Tipo: egreso (venta)
Cliente: Fábrica XYZ
Monto: $100,000
Status: pendiente
```

**Resultado:**

- ✅ Cuenta Corriente: +$100,000 (cliente debe)
- ❌ Caja: $0 (no hay efectivo aún)

**Paso 2 - Cliente Paga:**

```
Acción: Marcar boleta #EGR000200 como "pagada"
```

**Resultado:**

- ✅ Cuenta Corriente: -$100,000 (cliente pagó, balance = $0)
- ✅ Caja: +$100,000 (entra efectivo)

---

### **Ejemplo Real 2: Venta de Contado a Particular**

**Situación:** Cliente particular compra material por $5,000 y paga en efectivo.

**Paso 1 - Crear Boleta:**

```
Boleta: #EGR000201
Tipo: egreso (venta)
Cliente: NULL (Particular)
Monto: $5,000
Status: pagada
```

**Resultado:**

- ❌ Cuenta Corriente: $0 (no tiene cuenta corriente)
- ✅ Caja: +$5,000 (entra efectivo inmediato)

---

### **Ejemplo Real 3: Compra de Materiales**

**Situación:** Compramos chatarra a un proveedor por $50,000 y pagamos en efectivo.

**Paso 1 - Crear Boleta:**

```
Boleta: #ING000100
Tipo: ingreso (compra)
Cliente: NULL (es proveedor)
Monto: $50,000
Status: pagada
```

**Resultado:**

- ❌ Cuenta Corriente: $0 (no aplica para compras)
- ✅ Caja: -$50,000 (sale efectivo)

---

## 🚨 Casos Problemáticos

### **Problema 1: Pago Manual Sin Registrar en Caja**

**Situación:** Usuario registra pago manual de cliente pero olvida registrar el ingreso en caja.

**Consecuencia:**

- ✅ Cuenta Corriente: Correcta (balance reducido)
- ❌ Caja: Incorrecta (falta efectivo)

**Solución:**

- Capacitar usuarios para registrar AMBOS movimientos
- Considerar automatizar en futuras versiones

---

### **Problema 2: Boleta Cancelada**

**Situación:** Boleta a crédito se cancela después de creada.

**Estado Actual:**

- ✅ Cuenta Corriente: NO hay lógica para cancelaciones (debe agregarse)
- ✅ Caja: NO afecta (no había efectivo)

**Solución Propuesta:**

```sql
-- Agregar en trigger de cuenta corriente
ELSIF NEW.status = 'cancelada' AND OLD.status = 'pendiente' THEN
  -- Reversar el débito con un crédito
  movement_type_var := 'credito';
  movement_description := 'Cancelación de Boleta ' || NEW.ticket_number;
  -- ... crear movimiento
```

---

## ✅ Checklist de Validación

Para asegurar que ambos sistemas funcionen correctamente:

- [ ] Crear boleta venta a crédito → Solo afecta Cuenta Corriente
- [ ] Marcar como pagada → Afecta AMBOS (Cuenta Corriente + Caja)
- [ ] Crear boleta venta de contado → Solo afecta Caja
- [ ] Crear boleta compra pagada → Solo afecta Caja
- [ ] Pago manual → Solo afecta Cuenta Corriente (caja es manual)
- [ ] Balance Cuenta Corriente = Suma de débitos - créditos
- [ ] Balance Caja = Suma de ingresos - egresos
- [ ] Cliente "Particular" nunca afecta Cuenta Corriente

---

## 📚 Archivos Relacionados

### **Cuenta Corriente:**

- `scripts/08-client-account-movements.sql`
- `hooks/queries/use-client-account-query.ts`
- `components/client-account/`
- `docs/guides/CLIENT_ACCOUNT_LOGIC.md`

### **Caja:**

- `scripts/04-functions-triggers.sql`
- `hooks/queries/use-cash-movements-query.ts`
- `components/cash/`

---

**Última actualización:** 2025-10-10  
**Versión:** 1.0
