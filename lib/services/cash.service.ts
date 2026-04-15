/**
 * Servicio de Movimientos de Caja
 *
 * Contiene toda la lógica de negocio relacionada con movimientos de caja:
 * cálculos de balances, categorías, validaciones, etc.
 *
 * @module services/cash
 */

import type { Database } from "@/types/database";

type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"];
type MovementType = "ingreso" | "egreso" | "transferencia";
type Currency = "ARS" | "USD";

/**
 * Categorías de movimientos de caja disponibles
 */
export const CASH_CATEGORIES = [
  "Venta Material",
  "Compra Material",
  "Gastos Operativos",
  "Servicios",
  "Transferencia",
  "Comisiones",
  "Otros",
] as const;

export type CashCategory = (typeof CASH_CATEGORIES)[number];

/**
 * Calcula el impacto de un movimiento en el balance
 *
 * @param type - Tipo de movimiento
 * @param amount - Monto del movimiento
 * @returns Monto con signo (positivo para ingreso, negativo para egreso)
 *
 * @example
 * ```typescript
 * calculateBalanceChange('ingreso', 1000); // Returns: 1000
 * calculateBalanceChange('egreso', 1000);  // Returns: -1000
 * ```
 */
export function calculateBalanceChange(
  type: MovementType,
  amount: number
): number {
  if (amount < 0) {
    throw new Error("El monto no puede ser negativo");
  }

  switch (type) {
    case "ingreso":
      return amount;
    case "egreso":
      return -amount;
    case "transferencia":
      return 0; // Las transferencias no afectan el balance total
    default:
      throw new Error(`Tipo de movimiento inválido: ${type}`);
  }
}

/**
 * Actualiza un balance con un nuevo movimiento
 *
 * @param currentBalance - Balance actual
 * @param movementType - Tipo de movimiento
 * @param amount - Monto del movimiento
 * @returns Nuevo balance calculado
 */
export function updateBalance(
  currentBalance: number,
  movementType: MovementType,
  amount: number
): number {
  const change = calculateBalanceChange(movementType, amount);
  return currentBalance + change;
}

/**
 * Calcula el balance de una moneda específica
 *
 * @param movements - Array de movimientos
 * @param currency - Moneda a calcular
 * @returns Balance calculado
 */
export function calculateCurrencyBalance(
  movements: CashMovement[],
  currency: Currency
): number {
  return movements
    .filter((m) => m.currency === currency)
    .reduce((balance, movement) => {
      return (
        balance +
        calculateBalanceChange(
          movement.movement_type as MovementType,
          movement.amount
        )
      );
    }, 0);
}

/**
 * Filtra movimientos por criterios
 *
 * @param movements - Array de movimientos
 * @param filters - Objeto con filtros opcionales
 * @returns Array de movimientos filtrados
 */
export function filterCashMovements(
  movements: CashMovement[],
  filters: {
    type?: MovementType | "all";
    currency?: Currency | "all";
    category?: string;
    dateFrom?: string;
    dateTo?: string;
  }
): CashMovement[] {
  return movements.filter((movement) => {
    // Filtro por tipo
    if (
      filters.type &&
      filters.type !== "all" &&
      movement.movement_type !== filters.type
    ) {
      return false;
    }

    // Filtro por moneda
    if (
      filters.currency &&
      filters.currency !== "all" &&
      movement.currency !== filters.currency
    ) {
      return false;
    }

    // Filtro por categoría
    if (filters.category && movement.category !== filters.category) {
      return false;
    }

    // Filtro por rango de fechas
    if (filters.dateFrom && movement.created_at < filters.dateFrom) {
      return false;
    }

    if (filters.dateTo && movement.created_at > filters.dateTo) {
      return false;
    }

    return true;
  });
}

/**
 * Calcula estadísticas de movimientos en un período
 *
 * @param movements - Array de movimientos
 * @param currency - Moneda a analizar
 * @returns Objeto con estadísticas (ingresos, egresos, neto)
 */
export function calculatePeriodStats(
  movements: CashMovement[],
  currency: Currency
) {
  const filteredMovements = movements.filter((m) => m.currency === currency);

  const income = filteredMovements
    .filter((m) => m.movement_type === "ingreso")
    .reduce((sum, m) => sum + m.amount, 0);

  const expenses = filteredMovements
    .filter((m) => m.movement_type === "egreso")
    .reduce((sum, m) => sum + m.amount, 0);

  const net = income - expenses;

  return {
    income,
    expenses,
    net,
    movementCount: filteredMovements.length,
  };
}

/**
 * Calcula estadísticas por categoría
 *
 * @param movements - Array de movimientos
 * @param currency - Moneda a analizar
 * @returns Array de estadísticas por categoría
 */
export function calculateCategoryStats(
  movements: CashMovement[],
  currency?: Currency
) {
  const filteredMovements = currency
    ? movements.filter((m) => m.currency === currency)
    : movements;

  // Agrupar por categoría
  const groupedByCategory = filteredMovements.reduce((acc, movement) => {
    const category = movement.category || "Sin categoría";

    if (!acc[category]) {
      acc[category] = {
        category,
        income: 0,
        expenses: 0,
        count: 0,
      };
    }

    if (movement.movement_type === "ingreso") {
      acc[category].income += movement.amount;
    } else if (movement.movement_type === "egreso") {
      acc[category].expenses += movement.amount;
    }

    acc[category].count += 1;

    return acc;
  }, {} as Record<string, { category: string; income: number; expenses: number; count: number }>);

  return Object.values(groupedByCategory);
}

/**
 * Obtiene movimientos agrupados por fecha
 * Útil para gráficos y reportes
 *
 * @param movements - Array de movimientos
 * @param currency - Moneda a analizar
 * @returns Array de estadísticas por fecha
 */
export function getMovementsByDate(
  movements: CashMovement[],
  currency?: Currency
) {
  const filteredMovements = currency
    ? movements.filter((m) => m.currency === currency)
    : movements;

  // Agrupar por fecha
  const groupedByDate = filteredMovements.reduce((acc, movement) => {
    const date = movement.created_at.split("T")[0]; // Solo la fecha, sin hora

    if (!acc[date]) {
      acc[date] = {
        date,
        income: 0,
        expenses: 0,
        net: 0,
        count: 0,
      };
    }

    if (movement.movement_type === "ingreso") {
      acc[date].income += movement.amount;
    } else if (movement.movement_type === "egreso") {
      acc[date].expenses += movement.amount;
    }

    acc[date].net = acc[date].income - acc[date].expenses;
    acc[date].count += 1;

    return acc;
  }, {} as Record<string, { date: string; income: number; expenses: number; net: number; count: number }>);

  // Ordenar por fecha
  const values = Object.values(groupedByDate);
  return values.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Valida si una categoría es válida
 *
 * @param category - Categoría a validar
 * @returns true si es válida
 */
export function isValidCategory(category: string): category is CashCategory {
  return CASH_CATEGORIES.includes(category as CashCategory);
}

/**
 * Formatea el tipo de movimiento para mostrar
 *
 * @param type - Tipo de movimiento
 * @returns String formateado con ícono
 */
export function formatMovementType(type: MovementType): string {
  const labels = {
    ingreso: "📥 Ingreso",
    egreso: "📤 Egreso",
    transferencia: "🔄 Transferencia",
  };

  return labels[type] || type;
}

/**
 * Obtiene el color del badge según el tipo de movimiento
 *
 * @param type - Tipo de movimiento
 * @returns Clase de color para el badge
 */
export function getMovementTypeBadgeColor(type: MovementType): string {
  const colors = {
    ingreso: "bg-green-100 text-green-800",
    egreso: "bg-red-100 text-red-800",
    transferencia: "bg-blue-100 text-blue-800",
  };

  return colors[type] || "bg-gray-100 text-gray-800";
}

/**
 * Valida que haya fondos suficientes para un egreso
 *
 * @param currentBalance - Balance actual
 * @param amount - Monto del egreso
 * @returns true si hay fondos suficientes
 */
export function hasSufficientFunds(
  currentBalance: number,
  amount: number
): boolean {
  return currentBalance >= amount;
}
