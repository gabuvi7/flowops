# 📖 Lógica de Cuenta Corriente - Explicación Detallada

## 🎯 Objetivo

Este documento explica la lógica correcta de cómo funciona la cuenta corriente de clientes en el sistema.

---

## 🔑 Conceptos Clave

### **Balance Positivo (+)** → Cliente DEBE dinero a la empresa

### **Balance Negativo (-)** → Cliente tiene crédito a su favor (pagó de más)

### **Balance Cero (0)** → Cliente no debe nada

---

## 📊 Flujos de Boletas

### **1️⃣ VENTA A CRÉDITO (Pendiente)**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Usuario crea boleta de VENTA (egreso)                   │
│    - Total: $10,000                                         │
│    - Status: "pendiente" ← Cliente AÚN NO pagó             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Trigger automático: create_client_account_movement()    │
│    ✅ Se ejecuta INMEDIATAMENTE al crear la boleta         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Se crea movimiento DÉBITO                               │
│    - Tipo: débito                                          │
│    - Monto: $10,000                                        │
│    - Balance: +$10,000 (cliente debe)                     │
│    - Descripción: "Venta a crédito - Boleta #EGR000123"   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Cliente paga → Usuario marca boleta como "pagada"      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Trigger automático: create_client_account_movement()    │
│    ✅ Se ejecuta al cambiar de "pendiente" a "pagada"      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. Se crea movimiento CRÉDITO                              │
│    - Tipo: crédito                                         │
│    - Monto: $10,000                                        │
│    - Balance: $0 (sin deuda)                              │
│    - Descripción: "Pago de Boleta #EGR000123"             │
└─────────────────────────────────────────────────────────────┘
```

**Resultado final**: Cliente compró a crédito, luego pagó → Balance: $0

---

### **2️⃣ VENTA DE CONTADO (Pagada Directo)**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Usuario crea boleta de VENTA (egreso)                   │
│    - Total: $10,000                                         │
│    - Status: "pagada" ← Cliente YA pagó de contado        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Trigger automático: create_client_account_movement()    │
│    ❌ NO hace nada (OLD.status IS NULL y NEW.status = pagada)│
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. NO se crea movimiento en cuenta corriente              │
│    - Balance: Sin cambios                                  │
└─────────────────────────────────────────────────────────────┘
```

**Resultado final**: Venta de contado → No afecta cuenta corriente

---

### **3️⃣ PAGO MANUAL (Sin Boleta)**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Usuario registra pago manual desde la UI                │
│    - Cliente: Juan Pérez                                    │
│    - Monto: $5,000                                          │
│    - Descripción: "Pago en efectivo"                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Se llama a función SQL: register_client_payment()       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Se crea movimiento CRÉDITO                              │
│    - Tipo: crédito                                         │
│    - Monto: $5,000                                         │
│    - Balance: Se reduce en $5,000                          │
│    - Descripción: "Pago en efectivo"                       │
│    - ticket_id: NULL (no está asociado a boleta)          │
└─────────────────────────────────────────────────────────────┘
```

**Casos de uso**:

- Cliente hace un adelanto
- Cliente paga varias boletas a la vez
- Cliente abona a cuenta

---

### **4️⃣ REVERSIÓN DE PAGO (Poco Común)**

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Boleta estaba "pagada" → Se cambia a "pendiente"       │
│    (Ej: el cheque rebotó)                                   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Trigger automático: create_client_account_movement()    │
│    ✅ Se ejecuta al cambiar de "pagada" a "pendiente"      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Se crea movimiento DÉBITO                               │
│    - Tipo: débito                                          │
│    - Monto: $10,000                                        │
│    - Balance: +$10,000 (cliente debe de nuevo)            │
│    - Descripción: "Reversión de pago - Boleta #EGR000123" │
└─────────────────────────────────────────────────────────────┘
```

---

## 🏷️ Tipos de Movimientos

| **Tipo**    | **Significado**                        | **Efecto en Balance** | **Ejemplo**                  |
| ----------- | -------------------------------------- | --------------------- | ---------------------------- |
| **DÉBITO**  | Cliente DEBE dinero (compró a crédito) | `+` Aumenta           | Venta a crédito (pendiente)  |
| **CRÉDITO** | Cliente PAGA dinero                    | `-` Disminuye         | Pago de boleta o pago manual |

---

## 🔄 Tipos de Boletas

### **Boleta de VENTA (Egreso)**

- **Propósito**: Registrar venta de materiales a un cliente
- **Afecta cuenta corriente**: ✅ SÍ (si tiene cliente asociado)

**Lógica**:

```
Status "pendiente" → Cliente DEBE → DÉBITO (+)
Status "pagada"    → Cliente PAGÓ → CRÉDITO (-)
```

### **Boleta de COMPRA (Ingreso)**

- **Propósito**: Registrar compra de materiales a un proveedor
- **Afecta cuenta corriente**: ❌ NO (es nuestra deuda, no del cliente)

**Lógica**:

```
Status "pendiente" → NOSOTROS debemos al proveedor
Status "pagada"    → NOSOTROS pagamos al proveedor
```

---

## 📈 Ejemplos Prácticos

### **Ejemplo 1: Cliente Compra a Crédito y Paga**

| **Acción**                         | **Movimiento** | **Monto** | **Balance** |
| ---------------------------------- | -------------- | --------- | ----------- |
| Estado inicial                     | -              | -         | $0          |
| Crea boleta venta #001 (pendiente) | DÉBITO         | +$10,000  | $10,000     |
| Crea boleta venta #002 (pendiente) | DÉBITO         | +$5,000   | $15,000     |
| Marca boleta #001 como pagada      | CRÉDITO        | -$10,000  | $5,000      |
| Pago manual                        | CRÉDITO        | -$3,000   | $2,000      |
| Marca boleta #002 como pagada      | CRÉDITO        | -$5,000   | -$3,000\*   |

\*Cliente tiene $3,000 a su favor (pagó de más o se le debe un crédito)

---

### **Ejemplo 2: Venta de Contado (Sin Cuenta Corriente)**

| **Acción**                              | **Movimiento** | **Monto** | **Balance** |
| --------------------------------------- | -------------- | --------- | ----------- |
| Estado inicial                          | -              | -         | $0          |
| Crea boleta venta #003 (pagada directo) | -              | -         | $0          |
| Crea boleta venta #004 (pagada directo) | -              | -         | $0          |

**No hay movimientos en cuenta corriente** porque el cliente pagó de contado.

---

### **Ejemplo 3: Cliente Hace Adelanto**

| **Acción**                         | **Movimiento** | **Monto** | **Balance** |
| ---------------------------------- | -------------- | --------- | ----------- |
| Estado inicial                     | -              | -         | $0          |
| Pago manual (adelanto)             | CRÉDITO        | -$5,000   | -$5,000\*   |
| Crea boleta venta #005 (pendiente) | DÉBITO         | +$10,000  | $5,000      |
| Marca boleta #005 como pagada      | CRÉDITO        | -$10,000  | -$5,000\*   |

\*Cliente tiene $5,000 a su favor después de pagar la boleta.

---

## ✅ Validaciones del Sistema

### **1. En el Trigger SQL**

- ✅ Solo procesar boletas de VENTA (egreso)
- ✅ Solo procesar si la boleta tiene cliente asociado
- ✅ Distinguir entre INSERT (nueva boleta) y UPDATE (cambio de estado)
- ✅ Crear DÉBITO cuando status = "pendiente" (INSERT)
- ✅ Crear CRÉDITO cuando cambia de "pendiente" a "pagada" (UPDATE)
- ✅ NO crear movimiento si status = "pagada" (INSERT - venta de contado)

### **2. En Frontend (Zod)**

- ✅ Monto debe ser positivo (> 0.01)
- ✅ Descripción mínimo 5 caracteres
- ✅ Moneda debe ser "ARS" o "USD"
- ✅ Client_id debe ser UUID válido

---

## 🔒 Permisos RBAC

| **Acción**                 | **Admin** | **Operador** | **Consultor** |
| -------------------------- | --------- | ------------ | ------------- |
| Ver cuenta corriente       | ✅        | ✅           | ❌            |
| Registrar pagos manuales   | ✅        | ✅           | ❌            |
| Ver movimientos históricos | ✅        | ✅           | ❌            |

---

## 🚨 Casos Especiales

### **¿Qué pasa si se cancela una boleta?**

```sql
-- La lógica actual NO maneja cancelaciones
-- Si necesitas implementarlo, deberías agregar:

ELSIF NEW.status = 'cancelada' AND OLD.status = 'pendiente' THEN
  -- Reversar el débito (crear crédito)
  movement_type_var := 'credito';
  movement_description := 'Cancelación de Boleta ' || NEW.ticket_number;
  -- ... resto de la lógica
```

### **¿Se puede tener balance negativo?**

✅ **SÍ**, es válido. Significa que el cliente tiene crédito a su favor:

- Pagó de más
- Hizo un adelanto
- Se le devolvió mercadería (devolución)

### **¿Se pueden editar movimientos?**

❌ **NO**. Los movimientos son inmutables (solo INSERT, no UPDATE/DELETE):

- Garantiza integridad del historial
- Evita manipulación de registros
- Permite auditorías

Si hay un error, se debe crear un movimiento de corrección.

---

## 🔍 Troubleshooting

### **Problema: Balance no coincide con lo esperado**

1. Verificar movimientos del cliente:

   ```sql
   SELECT * FROM client_account_movements
   WHERE client_id = 'uuid-cliente'
   ORDER BY created_at DESC;
   ```

2. Recalcular balance manualmente:

   ```sql
   SELECT
     SUM(CASE WHEN movement_type = 'debito' THEN amount ELSE 0 END) -
     SUM(CASE WHEN movement_type = 'credito' THEN amount ELSE 0 END) AS balance_calculado
   FROM client_account_movements
   WHERE client_id = 'uuid-cliente' AND currency = 'ARS';
   ```

3. Comparar con `clients.current_account_balance_ars`

### **Problema: No se crea movimiento automático**

Verificar:

- ✅ La boleta es de tipo "egreso" (venta)
- ✅ La boleta tiene `client_id` asociado
- ✅ El trigger está habilitado
- ✅ El cliente tiene `client_type = 'empresa'` (No Particular)

---

## 📚 Archivos Relacionados

- **SQL**: `scripts/08-client-account-movements.sql`
- **Tipos**: `types/database.ts`
- **Validaciones**: `lib/validations/client-account.schema.ts`
- **Hooks**: `hooks/queries/use-client-account-query.ts`
- **Componentes**: `components/client-account/`
- **Guía**: `docs/guides/CLIENT_ACCOUNT_GUIDE.md`

---

**Última actualización**: 2025-10-10  
**Versión**: 2.0 (Lógica corregida)
