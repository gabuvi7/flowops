# 📚 Guía de Servicios de Lógica de Negocio

## 🎯 Visión General

Los **Servicios de Lógica de Negocio** son módulos independientes que contienen toda la lógica de cálculos, validaciones, transformaciones y reglas de negocio de la aplicación, **separados de los componentes de React**.

---

## 🏗️ Arquitectura

```
lib/services/
├── pricing.service.ts    # Cálculos de precios y descuentos
├── ticket.service.ts     # Lógica de boletas
├── cash.service.ts       # Movimientos de caja y balances
└── index.ts              # Exportaciones centralizadas
```

---

## 📦 Servicios Disponibles

### 1. **PricingService** - Cálculos de Precios

Funciones para manejar todo lo relacionado con precios, descuentos, comisiones y formateo de moneda.

#### Funciones Principales

```typescript
import { PricingService } from "@/lib/services";

// Calcular total de una línea con descuento
const total = PricingService.calculateLineTotal(
  10, // quantity
  100, // unitPrice
  10 // discountPercentage
);
// Returns: 900

// Calcular monto del descuento
const discount = PricingService.calculateDiscountAmount(10, 100, 10);
// Returns: 100

// Calcular total de múltiples líneas
const items = [
  { quantity: 10, unitPrice: 100, discountPercentage: 10 },
  { quantity: 5, unitPrice: 200, discountPercentage: 0 },
];
const multiTotal = PricingService.calculateMultiLineTotal(items);
// Returns: 1900

// Calcular comisión
const commission = PricingService.calculateCommission(10000, 5);
// Returns: 500

// Formatear moneda
const formatted = PricingService.formatCurrency(1234.56, "ARS");
// Returns: "$1.234,56"

// Calcular precio promedio ponderado
const avgPrice = PricingService.calculateWeightedAverage([
  { price: 100, quantity: 10 },
  { price: 120, quantity: 5 },
]);
// Returns: 106.67
```

#### Todas las Funciones

| Función                      | Descripción                                                      |
| ---------------------------- | ---------------------------------------------------------------- |
| `calculateLineTotal()`       | Calcula el total de una línea aplicando descuento por porcentaje |
| `calculateDiscountAmount()`  | Calcula el monto del descuento aplicado                          |
| `calculateMultiLineTotal()`  | Suma los totales de múltiples líneas                             |
| `calculateTotalDiscount()`   | Suma todos los descuentos aplicados                              |
| `calculateCommission()`      | Calcula comisión para clientes especiales                        |
| `formatCurrency()`           | Formatea montos en ARS o USD                                     |
| `calculateWeightedAverage()` | Calcula precio promedio ponderado                                |
| `roundToTwoDecimals()`       | Redondea a 2 decimales                                           |

---

### 2. **TicketService** - Lógica de Boletas

Funciones para manejar boletas (tickets), números, validaciones, filtros y estadísticas.

#### Funciones Principales

```typescript
import { TicketService } from "@/lib/services";

// Generar próximo número de boleta
const nextNumber = TicketService.generateTicketNumber(
  existingTickets,
  "ingreso"
);
// Returns: "00004150"

// Validar formato de número
const isValid = TicketService.isValidTicketNumber("00004150", "ingreso");
// Returns: true

// Verificar si está vencida
const isOverdue = TicketService.isTicketOverdue(ticket, 30);
// Returns: true/false

// Calcular antigüedad en días
const age = TicketService.getTicketAge("2024-01-01");
// Returns: número de días

// Filtrar boletas
const filtered = TicketService.filterTickets(tickets, {
  type: "ingreso",
  status: "pendiente",
  currency: "ARS",
  searchTerm: "00004",
  dateFrom: "2024-01-01",
  dateTo: "2024-01-31",
});

// Obtener estadísticas
const stats = TicketService.getTicketsSummary(tickets);
// Returns: {
//   totalTickets, pendingTickets, paidTickets,
//   totalAmountARS, totalAmountUSD, ...
// }

// Formateo
const formattedType = TicketService.formatTicketType("ingreso");
const formattedStatus = TicketService.formatTicketStatus("pendiente");
const badgeColor = TicketService.getStatusBadgeColor("pagada");
```

#### Todas las Funciones

| Función                  | Descripción                                   |
| ------------------------ | --------------------------------------------- |
| `generateTicketNumber()` | Genera el próximo número de boleta según tipo |
| `isValidTicketNumber()`  | Valida formato de número de boleta            |
| `isTicketOverdue()`      | Determina si una boleta está vencida          |
| `getTicketAge()`         | Calcula antigüedad en días                    |
| `filterTickets()`        | Filtra boletas por múltiples criterios        |
| `getTicketsSummary()`    | Calcula estadísticas de boletas               |
| `formatTicketType()`     | Formatea tipo para mostrar                    |
| `formatTicketStatus()`   | Formatea estado para mostrar                  |
| `getStatusBadgeColor()`  | Obtiene clase CSS para badge de estado        |

---

### 3. **CashService** - Movimientos de Caja

Funciones para manejar movimientos de caja, balances, categorías y estadísticas.

#### Funciones Principales

```typescript
import { CashService } from "@/lib/services";

// Categorías disponibles
console.log(CashService.CASH_CATEGORIES);
// ["Venta Material", "Compra Material", ...]

// Calcular impacto en balance
const change = CashService.calculateBalanceChange("ingreso", 1000);
// Returns: 1000 (positivo)

// Actualizar balance
const newBalance = CashService.updateBalance(currentBalance, "egreso", 500);

// Calcular balance de moneda específica
const arsBalance = CashService.calculateCurrencyBalance(movements, "ARS");

// Filtrar movimientos
const filtered = CashService.filterCashMovements(movements, {
  type: "ingreso",
  currency: "ARS",
  category: "Venta Material",
  dateFrom: "2024-01-01",
  dateTo: "2024-01-31",
});

// Estadísticas del período
const stats = CashService.calculatePeriodStats(movements, "ARS");
// Returns: { income, expenses, net, movementCount }

// Estadísticas por categoría
const categoryStats = CashService.calculateCategoryStats(movements);

// Movimientos agrupados por fecha
const dailyData = CashService.getMovementsByDate(movements, "ARS");

// Validaciones
const isValid = CashService.isValidCategory("Venta Material");
const hasFunds = CashService.hasSufficientFunds(balance, amount);

// Formateo
const formattedType = CashService.formatMovementType("ingreso");
const badgeColor = CashService.getMovementTypeBadgeColor("egreso");
```

#### Todas las Funciones

| Función                       | Descripción                                    |
| ----------------------------- | ---------------------------------------------- |
| `calculateBalanceChange()`    | Calcula impacto de un movimiento en el balance |
| `updateBalance()`             | Actualiza balance con un nuevo movimiento      |
| `calculateCurrencyBalance()`  | Calcula balance de una moneda específica       |
| `filterCashMovements()`       | Filtra movimientos por criterios               |
| `calculatePeriodStats()`      | Estadísticas de un período                     |
| `calculateCategoryStats()`    | Estadísticas por categoría                     |
| `getMovementsByDate()`        | Movimientos agrupados por fecha                |
| `isValidCategory()`           | Valida si una categoría es válida              |
| `formatMovementType()`        | Formatea tipo para mostrar                     |
| `getMovementTypeBadgeColor()` | Obtiene clase CSS para badge                   |
| `hasSufficientFunds()`        | Valida fondos suficientes                      |

---

## 🎨 Patrón de Uso

### ✅ **Forma Correcta** - Usar Servicios

```typescript
// components/ticket-form.tsx
import { PricingService } from '@/lib/services';

function TicketForm() {
  const [items, setItems] = useState([...]);

  // ✅ Usar servicio para cálculos
  const total = useMemo(() => {
    return PricingService.calculateMultiLineTotal(items);
  }, [items]);

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    // ✅ Usar servicio para recalcular
    updated[index].lineTotal = PricingService.calculateLineTotal(
      updated[index].quantity,
      updated[index].unitPrice,
      updated[index].discountPercentage
    );

    setItems(updated);
  };

  return <form>{/* ... */}</form>;
}
```

### ❌ **Forma Incorrecta** - Lógica en el Componente

```typescript
// ❌ NO HACER ESTO
function TicketForm() {
  const [items, setItems] = useState([...]);

  // ❌ Cálculo inline en el componente
  const total = useMemo(() => {
    return items.reduce((sum, item) => {
      const subtotal = item.quantity * item.unitPrice;
      const discount = subtotal * (item.discountPercentage / 100);
      return sum + (subtotal - discount);
    }, 0);
  }, [items]);

  // ❌ Lógica de negocio mezclada con UI
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    // ❌ Cálculo duplicado
    const material = updated[index];
    material.lineTotal = material.quantity * material.unitPrice -
                        (material.quantity * material.unitPrice * material.discountPercentage / 100);

    setItems(updated);
  };

  return <form>{/* ... */}</form>;
}
```

---

## 📊 Beneficios

### 1. **Testeabilidad**

```typescript
// Fácil de testear - funciones puras
describe("PricingService", () => {
  it("should calculate line total correctly", () => {
    const total = PricingService.calculateLineTotal(10, 100, 10);
    expect(total).toBe(900);
  });
});
```

### 2. **Reutilización**

```typescript
// Misma lógica en múltiples componentes
import { PricingService } from "@/lib/services";

// En TicketForm
const ticketTotal = PricingService.calculateMultiLineTotal(ticketItems);

// En InvoiceForm
const invoiceTotal = PricingService.calculateMultiLineTotal(invoiceItems);

// En ReportView
const reportTotal = PricingService.calculateMultiLineTotal(reportItems);
```

### 3. **Mantenibilidad**

```typescript
// Cambio en reglas de negocio en UN SOLO LUGAR
// lib/services/pricing.service.ts
export function calculateLineTotal(qty, price, discount) {
  // ✅ Cambio aquí afecta TODA la aplicación
  const subtotal = qty * price;
  const discountAmount = subtotal * (discount / 100);
  return roundToTwoDecimals(subtotal - discountAmount);
}
```

### 4. **Desacoplamiento**

```typescript
// No depende de React - puede usarse en cualquier contexto
import { PricingService } from '@/lib/services';

// En componente React
const ComponenteReact = () => {
  const total = PricingService.calculateTotal(items);
};

// En API Route
export async function POST(request) {
  const total = PricingService.calculateTotal(items);
}

// En tests
const total = PricingService.calculateTotal(items);

// En scripts
node -e "
  const { PricingService } = require('./lib/services');
  console.log(PricingService.calculateTotal(items));
"
```

---

## 🧪 Testing

### Ejemplo de Test

```typescript
// __tests__/services/pricing.service.test.ts
import { PricingService } from "@/lib/services";

describe("PricingService", () => {
  describe("calculateLineTotal", () => {
    it("should calculate total without discount", () => {
      const result = PricingService.calculateLineTotal(10, 100, 0);
      expect(result).toBe(1000);
    });

    it("should calculate total with 10% discount", () => {
      const result = PricingService.calculateLineTotal(10, 100, 10);
      expect(result).toBe(900);
    });

    it("should throw error for negative values", () => {
      expect(() => {
        PricingService.calculateLineTotal(-1, 100, 0);
      }).toThrow("Los valores no pueden ser negativos");
    });
  });

  describe("calculateCommission", () => {
    it("should calculate 5% commission correctly", () => {
      const result = PricingService.calculateCommission(10000, 5);
      expect(result).toBe(500);
    });

    it("should throw error for discount > 100%", () => {
      expect(() => {
        PricingService.calculateCommission(10000, 150);
      }).toThrow("La comisión no puede ser mayor a 100%");
    });
  });
});
```

---

## 🔗 Integración con React Query

Los servicios se usan típicamente dentro de los hooks de React Query:

```typescript
// hooks/queries/use-tickets-query.ts
import { PricingService, TicketService } from "@/lib/services";

export function useCreateTicketMutation() {
  return useMutation({
    mutationFn: async ({ ticketData, items }) => {
      // ✅ Usar servicios para cálculos y validaciones
      const subtotal = PricingService.calculateMultiLineTotal(items);
      const discountAmount = PricingService.calculateTotalDiscount(items);

      // Crear boleta en BD
      const { data, error } = await supabase.from("tickets").insert({
        ...ticketData,
        subtotal,
        discount_amount: discountAmount,
        total_amount: subtotal,
      });

      return data;
    },
  });
}
```

---

## 📁 Estructura de Archivos

```
lib/services/
├── pricing.service.ts      # Cálculos de precios
│   ├── calculateLineTotal()
│   ├── calculateDiscountAmount()
│   ├── calculateMultiLineTotal()
│   ├── calculateTotalDiscount()
│   ├── calculateCommission()
│   ├── formatCurrency()
│   ├── calculateWeightedAverage()
│   └── roundToTwoDecimals()
│
├── ticket.service.ts       # Lógica de boletas
│   ├── generateTicketNumber()
│   ├── isValidTicketNumber()
│   ├── isTicketOverdue()
│   ├── getTicketAge()
│   ├── filterTickets()
│   ├── getTicketsSummary()
│   ├── formatTicketType()
│   ├── formatTicketStatus()
│   └── getStatusBadgeColor()
│
├── cash.service.ts         # Movimientos de caja
│   ├── CASH_CATEGORIES (const)
│   ├── calculateBalanceChange()
│   ├── updateBalance()
│   ├── calculateCurrencyBalance()
│   ├── filterCashMovements()
│   ├── calculatePeriodStats()
│   ├── calculateCategoryStats()
│   ├── getMovementsByDate()
│   ├── isValidCategory()
│   ├── formatMovementType()
│   ├── getMovementTypeBadgeColor()
│   └── hasSufficientFunds()
│
└── index.ts                # Exportaciones centralizadas
    ├── export * from './pricing.service'
    ├── export * from './ticket.service'
    ├── export * from './cash.service'
    ├── export { PricingService }
    ├── export { TicketService }
    └── export { CashService }
```

---

## 🚀 Mejores Prácticas

### 1. **Importaciones Centralizadas**

```typescript
// ✅ Importar desde index
import { PricingService, TicketService } from "@/lib/services";

// ❌ Evitar importaciones directas
import { calculateLineTotal } from "@/lib/services/pricing.service";
```

### 2. **Funciones Puras**

```typescript
// ✅ Función pura - no modifica inputs
export function calculateLineTotal(qty, price, discount) {
  return qty * price * (1 - discount / 100);
}

// ❌ Función impura - modifica estado externo
let globalTotal = 0;
export function calculateLineTotal(qty, price, discount) {
  globalTotal += qty * price * (1 - discount / 100);
  return globalTotal;
}
```

### 3. **Validaciones Tempranas**

```typescript
// ✅ Validar inputs al inicio
export function calculateCommission(amount, percentage) {
  if (amount < 0 || percentage < 0) {
    throw new Error("Los valores no pueden ser negativos");
  }

  if (percentage > 100) {
    throw new Error("El porcentaje no puede ser mayor a 100%");
  }

  return amount * (percentage / 100);
}
```

### 4. **Documentación JSDoc**

````typescript
/**
 * Calcula el total de una línea con descuento
 *
 * @param quantity - Cantidad del material
 * @param unitPrice - Precio unitario
 * @param discountPercentage - Porcentaje de descuento (0-100)
 * @returns Total calculado
 *
 * @example
 * ```typescript
 * const total = calculateLineTotal(10, 100, 10);
 * // Returns: 900
 * ```
 */
export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  discountPercentage: number = 0
): number {
  // ...
}
````

---

## 🎓 Cuando Usar Servicios

### ✅ **SÍ usar servicios para:**

- Cálculos matemáticos o financieros
- Transformaciones de datos
- Validaciones de reglas de negocio
- Formateo de datos (monedas, fechas, etc.)
- Filtrado y ordenamiento complejos
- Generación de valores (números de boleta, etc.)
- Estadísticas y agregaciones
- Lógica reutilizable entre componentes

### ❌ **NO usar servicios para:**

- Estado de UI (loading, dialogs, etc.)
- Event handlers específicos del componente
- Lógica de navegación
- Efectos de animación
- Operaciones de DOM
- Lógica específica de un solo componente

---

## 📝 Resumen

Los **Servicios de Lógica de Negocio** son el corazón de la lógica empresarial de tu aplicación:

- **Funciones puras** sin dependencias de React
- **Fáciles de testear** con tests unitarios
- **Reutilizables** en toda la aplicación
- **Mantenibles** - cambios en un solo lugar
- **Documentadas** con JSDoc y TypeScript

---

## 🔗 Ver También

- [Error Handling Guide](./ERROR_HANDLING_GUIDE.md)
- [React Query Guide](./REACT_QUERY_GUIDE.md)
- [Validation Guide](./VALIDATION_GUIDE.md)
- [Configuration Guide](./CONFIGURATION_GUIDE.md)

---

**Última actualización:** 30 de septiembre de 2025  
**Versión:** 1.0.0
