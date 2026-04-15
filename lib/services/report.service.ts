/**
 * Report Service
 * Servicio para cálculos y lógica de negocio de reportes
 */

import type { Database } from "@/types/database";
import { getClientDisplayName } from "@/lib/utils";

type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
type Material = Database["public"]["Tables"]["materials"]["Row"];
type Client = Database["public"]["Tables"]["clients"]["Row"];
type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"];

/**
 * Calcular estadísticas resumen del período
 */
export function calculateSummaryStats(
  tickets: Ticket[],
  materials: Material[],
  clients: Client[]
) {
  const lowStockMaterials = materials.filter(
    (m) => m.current_stock < m.min_stock
  ).length;

  const pendingTickets = tickets.filter((t) => t.status === "pendiente");
  const pendingPaymentsARS = pendingTickets
    .filter((t) => t.currency === "ARS")
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);
  const pendingPaymentsUSD = pendingTickets
    .filter((t) => t.currency === "USD")
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  return {
    totalTransactions: tickets.length,
    activeClients: clients.filter((c) => c.is_active).length,
    materialsInStock: materials.length,
    lowStockItems: lowStockMaterials,
    pendingPaymentsARS,
    pendingPaymentsUSD,
  };
}

/**
 * Filtrar tickets por rango de fechas
 */
export function filterTicketsByDateRange(
  tickets: Ticket[],
  dateFrom: string,
  dateTo: string
): Ticket[] {
  return tickets.filter((t) => {
    const ticketDate = t.created_at.split("T")[0];
    return ticketDate >= dateFrom && ticketDate <= dateTo;
  });
}

/**
 * Filtrar movimientos de caja por rango de fechas
 */
export function filterCashMovementsByDateRange(
  movements: CashMovement[],
  dateFrom: string,
  dateTo: string
): CashMovement[] {
  return movements.filter((m) => {
    const movementDate = m.created_at.split("T")[0];
    return movementDate >= dateFrom && movementDate <= dateTo;
  });
}

/**
 * Obtener movimientos agrupados por día
 */
export function getDailyMovementData(
  movements: CashMovement[],
  currency?: "ARS" | "USD"
) {
  const filteredMovements = currency
    ? movements.filter((m) => m.currency === currency)
    : movements;

  // Agrupar por fecha
  const dailyData = filteredMovements.reduce((acc, movement) => {
    const date = movement.created_at.split("T")[0];

    if (!acc[date]) {
      acc[date] = { date, income: 0, expenses: 0 };
    }

    if (movement.movement_type === "ingreso") {
      acc[date].income += movement.amount;
    } else {
      acc[date].expenses += movement.amount;
    }

    return acc;
  }, {} as Record<string, { date: string; income: number; expenses: number }>);

  return Object.values(dailyData)
    .map((d) => ({
      ...d,
      net: d.income - d.expenses,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

const CATEGORY_DISPLAY_NAMES: Record<string, string> = {
  ajuste: "Ajuste por cancelacion",
  "Compra de materiales": "Compra de materiales",
  "Venta de materiales": "Venta de materiales",
  Comisiones: "Comisiones",
};

function normalizeCategoryName(category: string): string {
  return CATEGORY_DISPLAY_NAMES[category] ?? category;
}

/**
 * Obtener distribución por categorías
 */
export function getCategoryDistribution(
  movements: CashMovement[],
  currency?: "ARS" | "USD"
) {
  const filteredMovements = currency
    ? movements.filter((m) => m.currency === currency)
    : movements;

  const categoryData = filteredMovements.reduce((acc, movement) => {
    const category = normalizeCategoryName(movement.category);

    if (!acc[category]) {
      acc[category] = { category, income: 0, expenses: 0 };
    }

    if (movement.movement_type === "ingreso") {
      acc[category].income += movement.amount;
    } else {
      acc[category].expenses += movement.amount;
    }

    return acc;
  }, {} as Record<string, { category: string; income: number; expenses: number }>);

  return Object.values(categoryData)
    .map((d) => ({
      ...d,
      total: d.income + d.expenses,
    }))
    .sort((a, b) => b.total - a.total);
}

/**
 * Obtener datos de materiales con opciones de ordenamiento
 */
export function getMaterialsData(
  materials: Material[],
  options: { sort?: "most" | "least"; limit?: number } = {}
) {
  const { sort = "most", limit } = options;

  let filtered = materials.filter((m) => m.is_active);

  filtered.sort((a, b) =>
    sort === "most"
      ? b.current_stock - a.current_stock
      : a.current_stock - b.current_stock
  );

  if (limit) {
    filtered = filtered.slice(0, limit);
  }

  return filtered.map((material) => ({
    material: material.name,
    stock: material.current_stock,
    unidad: material.unit,
    minStock: material.min_stock,
    precioCompraARS: material.avg_purchase_price_ars || 0,
    precioCompraUSD: material.avg_purchase_price_usd || 0,
    precioVentaARS: material.current_sale_price_ars || 0,
    precioVentaUSD: material.current_sale_price_usd || 0,
    valorARS: material.current_stock * (material.avg_purchase_price_ars || 0),
    valorUSD: material.current_stock * (material.avg_purchase_price_usd || 0),
  }));
}

export type ClientSortField = "transacciones" | "monto" | "saldo";

/**
 * Obtener datos de clientes con opciones de ordenamiento
 */
export function getClientsData(
  clients: Client[],
  tickets: Ticket[],
  options: { sortBy?: ClientSortField; limit?: number } = {}
) {
  const { sortBy = "transacciones", limit } = options;

  const mapped = clients
    .filter((c) => c.is_active)
    .map((client) => {
      const clientTickets = tickets.filter((t) => t.client_id === client.id);
      const totalAmountARS = clientTickets
        .filter((t) => t.currency === "ARS")
        .reduce((sum, t) => sum + (t.total_amount || 0), 0);
      const totalAmountUSD = clientTickets
        .filter((t) => t.currency === "USD")
        .reduce((sum, t) => sum + (t.total_amount || 0), 0);

      return {
        cliente: getClientDisplayName(client),
        transacciones: clientTickets.length,
        facturadoARS: totalAmountARS,
        facturadoUSD: totalAmountUSD,
        saldoCtaCteARS: client.current_account_balance_ars || 0,
        saldoCtaCteUSD: client.current_account_balance_usd || 0,
      };
    });

  mapped.sort((a, b) => {
    switch (sortBy) {
      case "monto":
        return (b.facturadoARS + b.facturadoUSD) - (a.facturadoARS + a.facturadoUSD);
      case "saldo":
        return (
          Math.abs(b.saldoCtaCteARS) + Math.abs(b.saldoCtaCteUSD) -
          (Math.abs(a.saldoCtaCteARS) + Math.abs(a.saldoCtaCteUSD))
        );
      default:
        return b.transacciones - a.transacciones;
    }
  });

  return limit ? mapped.slice(0, limit) : mapped;
}

/**
 * Colores para gráficos
 */
export function getChartColors() {
  return {
    primary: ["#B87333", "#C0C0C0", "#8B4513", "#CD7F32", "#2F4F4F", "#4B0082"],
    income: "#10b981", // green
    expense: "#ef4444", // red
    net: "#3b82f6", // blue
    ars: "#3b82f6", // blue
    usd: "#10b981", // green
  };
}
