# 📊 Guía de Cuenta Corriente de Clientes

**Fecha de Creación**: 10 de Octubre de 2025  
**Última Actualización**: 10 de Octubre de 2025  
**Versión**: 1.0.0

---

## 🎯 Propósito

Este sistema permite llevar un registro detallado de la cuenta corriente de cada cliente, incluyendo:

- ✅ Movimientos automáticos desde boletas pagadas
- ✅ Registro manual de pagos
- ✅ Balance en tiempo real (ARS y USD)
- ✅ Historial completo de transacciones

---

## 🗄️ Estructura de Base de Datos

### **Tabla `client_account_movements`**

```sql
CREATE TABLE client_account_movements (
  id UUID PRIMARY KEY,
  client_id UUID REFERENCES clients(id),
  movement_type VARCHAR(10) CHECK (movement_type IN ('debito', 'credito')),
  currency VARCHAR(3) CHECK (currency IN ('ARS', 'USD')),
  amount DECIMAL(15,2),
  balance_after DECIMAL(15,2),
  ticket_id UUID REFERENCES tickets(id),
  description TEXT,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 📋 Tipos de Movimientos

### **1. Débito (Cliente Debe)**

- **Cuándo se registra**: Cuando una boleta de venta (egreso) se crea como "pendiente"
- **Efecto**: Crea una deuda del cliente (venta a crédito)
- **Ejemplo**: Cliente compra materiales por $10,000 a crédito (pendiente)
- **Balance**: Se incrementa (+$10,000)

### **2. Crédito (Cliente Paga)**

- **Cuándo se registra**:
  1. Cuando una boleta "pendiente" se marca como "pagada"
  2. Cuando se registra un pago manual
- **Efecto**: Reduce la deuda del cliente
- **Ejemplo**: Cliente paga la boleta pendiente o hace un pago en efectivo
- **Balance**: Se reduce (-$10,000)

---

## 🔄 Flujo Automático

### **CASO 1: Venta a Crédito (Boleta Pendiente)**

```
1. Usuario crea boleta de venta (egreso) → Status: "pendiente"
   ├─> ✅ Trigger: create_client_account_movement()
   ├─> ✅ Se crea movimiento DÉBITO (cliente debe)
   ├─> ✅ Balance del cliente: +$10,000
   └─> ✅ Descripción: "Venta a crédito - Boleta #EGR000123"

2. Luego, cliente paga → Usuario marca boleta como "pagada"
   ├─> ✅ Trigger: create_client_account_movement()
   ├─> ✅ Se crea movimiento CRÉDITO (cliente paga)
   ├─> ✅ Balance del cliente: -$10,000
   └─> ✅ Descripción: "Pago de Boleta #EGR000123"
```

### **CASO 2: Venta de Contado (Boleta Pagada Directo)**

```
1. Usuario crea boleta de venta (egreso) → Status: "pagada"
   ├─> ❌ NO se crea movimiento (cliente pagó de contado)
   └─> ❌ Balance del cliente: Sin cambios
```

### **CASO 3: Reversión (Poco Común)**

```
1. Boleta estaba "pagada" → Se cambia a "pendiente"
   ├─> ✅ Trigger: create_client_account_movement()
   ├─> ✅ Se crea movimiento DÉBITO (cliente debe de nuevo)
   ├─> ✅ Balance del cliente: +$10,000
   └─> ✅ Descripción: "Reversión de pago - Boleta #EGR000123"
```

---

## 💰 Registro Manual de Pagos

### **Función SQL: `register_client_payment()`**

```sql
SELECT register_client_payment(
  p_client_id := '123-uuid-456',
  p_currency := 'ARS',
  p_amount := 5000.00,
  p_description := 'Pago en efectivo',
  p_notes := 'Pago parcial de deuda',
  p_created_by := 'user-uuid'
);
```

**Parámetros:**

- `p_client_id`: UUID del cliente
- `p_currency`: "ARS" o "USD"
- `p_amount`: Monto del pago (positivo)
- `p_description`: Descripción del pago (mínimo 5 caracteres)
- `p_notes`: (Opcional) Notas adicionales
- `p_created_by`: (Opcional) UUID del usuario que registra

---

## 🎨 Componentes UI

### **1. ClientAccountSummary**

**Ubicación**: `components/client-account/client-account-summary.tsx`

**Propósito**: Muestra el resumen de saldos del cliente

**Props**:

```typescript
{
  clientName: string;
  balanceARS: number;
  balanceUSD: number;
}
```

---

### **2. ClientAccountList**

**Ubicación**: `components/client-account/client-account-list.tsx`

**Propósito**: Lista todos los movimientos de la cuenta corriente

**Props**:

```typescript
{
  movements: ClientAccountMovement[];
}
```

**Columnas**:

- Fecha
- Tipo (Débito/Crédito)
- Moneda (ARS/USD)
- Monto
- Balance después del movimiento
- Descripción
- N° de Boleta (si aplica)

---

### **3. ClientPaymentForm**

**Ubicación**: `components/client-account/client-payment-form.tsx`

**Propósito**: Formulario para registrar pagos manuales

**Props**:

```typescript
{
  clientId: string;
  onSubmit: (formData: FormData) => void;
  isSubmitting: boolean;
}
```

---

### **4. ClientAccountManagement**

**Ubicación**: `components/client-account/client-account-management.tsx`

**Propósito**: Componente orquestador principal

**Props**:

```typescript
{
  clientId: string;
}
```

---

## 🔒 Permisos RBAC

### **Nuevos Permisos Agregados:**

```typescript
"view:clients:account"; // Ver cuenta corriente detallada
"manage:clients:payments"; // Registrar pagos de clientes
```

### **Distribución por Rol:**

| **Permiso**               | **Administrador** | **Operador** | **Consultor** |
| ------------------------- | ----------------- | ------------ | ------------- |
| `view:clients:account`    | ✅                | ✅           | ❌            |
| `manage:clients:payments` | ✅                | ✅           | ❌            |

---

## 🚀 Hooks de React Query

### **1. useClientAccountMovementsQuery**

**Propósito**: Obtener movimientos de cuenta corriente

**Uso**:

```typescript
const { data: movements, isLoading } = useClientAccountMovementsQuery(
  clientId,
  "ALL" // "ARS" | "USD" | "ALL"
);
```

---

### **2. useClientAccountSummaryQuery**

**Propósito**: Obtener resumen de cuenta corriente

**Uso**:

```typescript
const { data: summary, isLoading } = useClientAccountSummaryQuery(clientId);

// summary = {
//   clientName: string;
//   balanceARS: number;
//   balanceUSD: number;
//   lastMovementARS: {...};
//   lastMovementUSD: {...};
// }
```

---

### **3. useRegisterPaymentMutation**

**Propósito**: Registrar un pago manual

**Uso**:

```typescript
const registerPaymentMutation = useRegisterPaymentMutation();

await registerPaymentMutation.mutateAsync({
  client_id: "uuid-123",
  currency: "ARS",
  amount: 5000,
  description: "Pago en efectivo",
  notes: "Pago parcial",
});
```

---

## 📍 Rutas

### **Ver Cuenta Corriente de un Cliente:**

```
/clients/[clientId]/account
```

**Ejemplo**:

```
/clients/123-uuid-456/account
```

---

## 🔗 Integración

### **Desde Lista de Clientes:**

El botón de "Ver Cuenta Corriente" aparece solo para:

- ✅ Clientes "No Particulares" (`client_type === "empresa"`)
- ✅ Usuarios con permiso `view:clients:account`

**Código**:

```typescript
{
  client.client_type === "empresa" && canViewFinancials && (
    <Link href={`/clients/${client.id}/account`}>
      <Button variant="ghost" size="sm" title="Ver cuenta corriente">
        <FileText className="w-4 h-4" />
      </Button>
    </Link>
  );
}
```

---

## 📊 Ejemplos de Uso

### **Ejemplo 1: Venta a Crédito (Cliente Debe)**

```
1. Se crea boleta de venta #EGR000123 A CRÉDITO
   - Cliente: Juan Pérez
   - Total: $50,000 ARS
   - Status: pendiente ← Cliente AÚN NO pagó

   → Movimiento automático (trigger):
   - Tipo: DÉBITO (cliente debe)
   - Monto: +$50,000
   - Balance: $50,000 (cliente debe)
   - Descripción: "Venta a crédito - Boleta #EGR000123"

2. Luego, cliente paga → Se marca como pagada
   → Movimiento automático (trigger):
   - Tipo: CRÉDITO (cliente paga)
   - Monto: -$50,000
   - Balance: $0 (sin deuda)
   - Descripción: "Pago de Boleta #EGR000123"
```

---

### **Ejemplo 2: Venta de Contado (Sin Cuenta Corriente)**

```
1. Se crea boleta de venta #EGR000124 DE CONTADO
   - Cliente: María López
   - Total: $30,000 ARS
   - Status: pagada ← Cliente YA pagó al crear

   → NO se crea movimiento (pagó de contado)
   → Balance del cliente: Sin cambios
```

---

### **Ejemplo 3: Pago Manual (Adelanto o Pago Parcial)**

```
1. Usuario registra pago manual
   - Cliente: Juan Pérez
   - Monto: $30,000 ARS
   - Descripción: "Pago parcial en efectivo"

   → Movimiento:
   - Tipo: CRÉDITO (cliente paga)
   - Monto: -$30,000
   - Balance anterior: $50,000 (debía)
   - Balance nuevo: $20,000 (sigue debiendo)
```

---

## ⚠️ Consideraciones Importantes

### **1. Solo Clientes con Cuenta Corriente**

- Los clientes "Particulares" NO tienen cuenta corriente
- Solo clientes "No Particulares" (`client_type === "empresa"`)

### **2. Movimientos Automáticos**

- **Se crean DÉBITOS** cuando una boleta de venta se crea como "pendiente" (cliente debe)
- **Se crean CRÉDITOS** cuando una boleta "pendiente" se marca como "pagada" (cliente paga)
- **NO se crean movimientos** si la boleta se crea directamente como "pagada" (venta de contado)
- **Solo boletas de VENTA (egreso)** afectan la cuenta corriente del cliente
- Boletas de COMPRA (ingreso) NO afectan la cuenta corriente del cliente

### **3. Validaciones**

- Todos los montos deben ser positivos
- La descripción debe tener al menos 5 caracteres
- La moneda debe ser "ARS" o "USD"

### **4. Seguridad**

- RLS (Row Level Security) habilitado
- Solo Admin y Operador pueden ver movimientos
- Solo Admin y Operador pueden registrar pagos
- Consultor NO tiene acceso

---

## 🛠️ Mantenimiento

### **Ver saldo actual de un cliente:**

```sql
SELECT
  name,
  current_account_balance_ars,
  current_account_balance_usd
FROM clients
WHERE id = 'client-uuid';
```

### **Ver historial de movimientos:**

```sql
SELECT
  movement_type,
  currency,
  amount,
  balance_after,
  description,
  created_at
FROM client_account_movements
WHERE client_id = 'client-uuid'
ORDER BY created_at DESC;
```

---

## 📚 Referencias

- **Validaciones**: `lib/validations/client-account.schema.ts`
- **Tipos**: `types/database.ts`
- **Permisos**: `lib/permissions.ts`
- **Hooks**: `hooks/queries/use-client-account-query.ts`
- **Scripts SQL**: `scripts/08-client-account-movements.sql`

---

## ✅ Checklist de Implementación

- [x] Tabla `client_account_movements` creada
- [x] Trigger para movimientos automáticos
- [x] Función `register_client_payment()`
- [x] RLS Policies configuradas
- [x] Validaciones Zod
- [x] Tipos TypeScript
- [x] Hooks de React Query
- [x] Componentes UI
- [x] Permisos RBAC
- [x] Página de cuenta corriente
- [x] Integración con lista de clientes
- [x] Documentación completa

---

**Sistema completo y funcionan listo para producción!** ✨
