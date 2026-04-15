# Guía de Servicios de Lógica de Negocio

Esta guía documenta todos los servicios de lógica de negocio implementados en el sistema, explicando su propósito, uso y mejores prácticas.

## 📋 Índice

1. [Introducción](#introducción)
2. [Servicios Disponibles](#servicios-disponibles)
3. [PricingService](#pricingservice)
4. [TicketService](#ticketservice)
5. [CashService](#cashservice)
6. [DashboardService](#dashboardservice)
7. [Mejores Prácticas](#mejores-prácticas)

---

## Introducción

Los servicios de lógica de negocio son **funciones puras** que encapsulan cálculos, transformaciones y validaciones de datos. Están separados de los componentes de UI para:

- ✅ **Reutilización**: Un cálculo puede usarse en múltiples componentes
- ✅ **Testabilidad**: Funciones puras fáciles de probar
- ✅ **Mantenimiento**: Lógica centralizada en un solo lugar
- ✅ **Documentación**: Código auto-documentado con JSDoc
- ✅ **Consistencia**: Misma lógica en toda la aplicación

---

## Servicios Disponibles

| Servicio             | Archivo                             | Propósito                                |
| -------------------- | ----------------------------------- | ---------------------------------------- |
| **PricingService**   | `lib/services/pricing.service.ts`   | Cálculos de precios, descuentos, totales |
| **TicketService**    | `lib/services/ticket.service.ts`    | Lógica de boletas (tickets)              |
| **CashService**      | `lib/services/cash.service.ts`      | Movimientos de caja y balances           |
| **DashboardService** | `lib/services/dashboard.service.ts` | Agregaciones para el dashboard           |

---

## PricingService

### Propósito

Maneja todos los cálculos relacionados con precios, descuentos, totales y formateo de moneda.

### Funciones Principales

#### `calculateLineTotal(quantity, unitPrice, discountPercentage)`

Calcula el total de una línea de material aplicando descuentos.

```typescript
import { PricingService } from "@/lib/services";

const total = PricingService.calculateLineTotal(10, 100, 10);
// Returns: 900 (10 × 100 - 10%)
```

#### `formatCurrency(amount, currency)`

Formatea un monto en la moneda especificada.

```typescript
PricingService.formatCurrency(1234.56, "ARS"); // "$1.234,56"
PricingService.formatCurrency(1234.56, "USD"); // "USD 1,234.56"
```

#### `calculateWeightedAverage(prices)`

Calcula el precio promedio ponderado (útil para costos de inventario).

```typescript
const avgPrice = PricingService.calculateWeightedAverage([
  { price: 100, quantity: 10 },
  { price: 120, quantity: 5 },
]);
// Returns: 106.67
```

### Uso en Componentes

```typescript
// En un componente
import { PricingService } from "@/lib/services";

export function MyComponent() {
  const lineTotal = useMemo(
    () => PricingService.calculateLineTotal(quantity, price, discount),
    [quantity, price, discount]
  );

  return <p>Total: {PricingService.formatCurrency(lineTotal, "ARS")}</p>;
}
```

---

## TicketService

### Propósito

Encapsula toda la lógica relacionada con boletas (tickets): generación de números, validaciones, filtros y resúmenes.

### Funciones Principales

#### `generateTicketNumber(existingTickets, type)`

Genera el próximo número de boleta basado en el tipo.

```typescript
const nextNumber = TicketService.generateTicketNumber(tickets, "ingreso");
// Returns: "00004150"
```

#### `getTicketsSummary(tickets)`

Obtiene un resumen estadístico de boletas.

```typescript
const summary = TicketService.getTicketsSummary(tickets);
// Returns: {
//   totalTickets: 150,
//   pendingTickets: 20,
//   totalAmountARS: 500000,
//   totalAmountUSD: 5000,
//   ...
// }
```

#### `filterTickets(tickets, filters)`

Filtra boletas por múltiples criterios.

```typescript
const filtered = TicketService.filterTickets(tickets, {
  type: "egreso",
  status: "pendiente",
  currency: "ARS",
  dateFrom: "2024-01-01",
  dateTo: "2024-12-31",
});
```

### Uso en Componentes

```typescript
import { TicketService } from "@/lib/services";

export function TicketList() {
  const { data: tickets } = useTicketsQuery();

  const summary = useMemo(
    () => TicketService.getTicketsSummary(tickets),
    [tickets]
  );

  const filtered = useMemo(
    () => TicketService.filterTickets(tickets, { status: "pendiente" }),
    [tickets]
  );

  return (
    <div>
      <p>Pendientes: {summary.pendingTickets}</p>
      {/* Render filtered tickets */}
    </div>
  );
}
```

---

## CashService

### Propósito

Maneja toda la lógica de movimientos de caja: cálculos de balances, estadísticas por período, agrupaciones por categoría y fecha.

### Funciones Principales

#### `calculateCurrencyBalance(movements, currency)`

Calcula el balance total para una moneda específica.

```typescript
const balance = CashService.calculateCurrencyBalance(movements, "ARS");
// Returns: 125000
```

#### `calculatePeriodStats(movements, currency)`

Calcula estadísticas de un período (ingresos, egresos, neto).

```typescript
const stats = CashService.calculatePeriodStats(todayMovements, "ARS");
// Returns: {
//   income: 85000,
//   expenses: 45000,
//   net: 40000,
//   movementCount: 12
// }
```

#### `getMovementsByDate(movements, currency)`

Agrupa movimientos por fecha para gráficos.

```typescript
const daily = CashService.getMovementsByDate(movements, "ARS");
// Returns: [
//   { date: '2024-01-01', income: 50000, expenses: 20000, net: 30000 },
//   { date: '2024-01-02', income: 35000, expenses: 25000, net: 10000 },
//   ...
// ]
```

### Uso en Componentes

```typescript
import { CashService } from "@/lib/services";

export function CashDashboard() {
  const { data: movements } = useCashMovementsQuery();

  const balances = useMemo(
    () => ({
      ARS: CashService.calculateCurrencyBalance(movements, "ARS"),
      USD: CashService.calculateCurrencyBalance(movements, "USD"),
    }),
    [movements]
  );

  const stats = useMemo(
    () => CashService.calculatePeriodStats(movements, "ARS"),
    [movements]
  );

  return (
    <div>
      <p>Balance: {PricingService.formatCurrency(balances.ARS, "ARS")}</p>
      <p>Ingresos del día: {stats.income}</p>
    </div>
  );
}
```

---

## DashboardService

### Propósito

Calcula agregaciones y estadísticas para el dashboard principal, combinando datos de múltiples fuentes (tickets, materiales, clientes, caja).

### Funciones Principales

#### `calculateDashboardStats(data)`

Función principal que calcula todas las estadísticas del dashboard.

```typescript
const stats = DashboardService.calculateDashboardStats({
  cashMovements,
  materials,
  clients,
  tickets,
  ticketItems,
});

// Returns: {
//   cajaPesos: 125000,
//   cajaDolares: 2500,
//   materialesStock: 45,
//   materialesStockBajo: 3,
//   clientesActivos: 23,
//   boletasHoy: 8,
//   ventasHoyARS: 85000,
//   comprasHoyARS: 45000,
//   recentTransactions: [...],
//   lowStockMaterials: [...]
// }
```

#### `getRecentTransactions(tickets, ticketItems, clients, materials, limit)`

Obtiene las transacciones más recientes con información completa.

```typescript
const recent = DashboardService.getRecentTransactions(
  tickets,
  ticketItems,
  clients,
  materials,
  5 // limit
);
// Returns: [
//   {
//     id: '...',
//     ticketNumber: '00004150',
//     type: 'Venta',
//     client: 'Juan Pérez',
//     material: 'Cobre',
//     amount: 15000,
//     currency: 'ARS'
//   },
//   ...
// ]
```

#### `getLowStockMaterials(materials, limit)`

Obtiene materiales con stock bajo ordenados por criticidad.

```typescript
const lowStock = DashboardService.getLowStockMaterials(materials, 3);
// Returns: [
//   { id: '...', name: 'Cobre Cable', stock: 5, minStock: 20, unit: 'kg' },
//   ...
// ]
```

### Uso en Componentes

```typescript
import { useDashboardStats } from "@/hooks/queries/use-dashboard-query";
import { PricingService } from "@/lib/services";

export function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) return <Loader />;

  return (
    <div>
      <h2>Caja Pesos</h2>
      <p>{PricingService.formatCurrency(stats.cajaPesos, "ARS")}</p>

      <h2>Boletas de Hoy</h2>
      <p>{stats.boletasHoy}</p>

      <h2>Materiales con Stock Bajo</h2>
      {stats.lowStockMaterials.map((m) => (
        <div key={m.id}>
          {m.name}: {m.stock} {m.unit}
        </div>
      ))}
    </div>
  );
}
```

---

## Mejores Prácticas

### 1. ✅ Siempre Usar Servicios para Cálculos

**❌ MAL - Lógica en el componente:**

```typescript
export function MyComponent() {
  const total = quantity * price - (quantity * price * discount) / 100;
  return <p>Total: ${total}</p>;
}
```

**✅ BIEN - Usar servicio:**

```typescript
export function MyComponent() {
  const total = PricingService.calculateLineTotal(quantity, price, discount);
  return <p>Total: {PricingService.formatCurrency(total, "ARS")}</p>;
}
```

### 2. ✅ Usar `useMemo` para Cálculos Costosos

```typescript
export function MyComponent() {
  const { data: tickets } = useTicketsQuery();

  const summary = useMemo(
    () => TicketService.getTicketsSummary(tickets),
    [tickets]
  );

  return <div>Total: {summary.totalAmount}</div>;
}
```

### 3. ✅ No Duplicar Lógica

Si un cálculo se repite en múltiples componentes, debe estar en un servicio.

### 4. ✅ Documentar con JSDoc

Todos los servicios incluyen documentación JSDoc completa con ejemplos.

### 5. ✅ Funciones Puras

Los servicios deben ser **funciones puras**:

- No modifican sus argumentos
- No tienen efectos secundarios
- Mismo input → mismo output
- Fáciles de testear

```typescript
// ✅ Función pura
export function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ NO es función pura (tiene efectos secundarios)
export function saveTotal(items: Item[]): number {
  const total = items.reduce((sum, item) => sum + item.price, 0);
  localStorage.setItem("total", total.toString()); // ❌ Efecto secundario
  return total;
}
```

---

## Resumen de Ubicaciones

```
lib/services/
├── pricing.service.ts      # Cálculos de precios
├── ticket.service.ts       # Lógica de boletas
├── cash.service.ts         # Movimientos de caja
├── dashboard.service.ts    # Agregaciones del dashboard
└── index.ts               # Punto de entrada (exporta todo)
```

## Importación

```typescript
// Importar todos los servicios
import {
  PricingService,
  TicketService,
  CashService,
  DashboardService,
} from "@/lib/services";

// O importar funciones individuales
import { calculateLineTotal, formatCurrency } from "@/lib/services";
```

---

**Última actualización:** Octubre 2025
