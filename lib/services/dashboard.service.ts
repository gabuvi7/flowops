/**
 * Servicio de Dashboard
 *
 * Contiene toda la lógica de negocio para cálculos y agregaciones
 * de datos del dashboard principal.
 *
 * @module services/dashboard
 */

import type { Database } from "@/types/database";
import { getClientDisplayName } from "@/lib/utils";

type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"];
type Material = Database["public"]["Tables"]["materials"]["Row"];
type Client = Database["public"]["Tables"]["clients"]["Row"];
type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
type TicketItem = Database["public"]["Tables"]["ticket_items"]["Row"];

/**
 * Calcula el balance de caja para una moneda específica
 *
 * @param movements - Array de movimientos de caja
 * @param currency - Moneda a calcular ("ARS" o "USD")
 * @returns Balance total calculado
 */
export function calculateCashBalance(
  movements: CashMovement[],
  currency: "ARS" | "USD"
): number {
  return movements
    .filter((m) => m.currency === currency)
    .reduce((balance, movement) => {
      if (movement.movement_type === "ingreso") {
        return balance + movement.amount;
      } else if (movement.movement_type === "egreso") {
        return balance - movement.amount;
      }
      return balance;
    }, 0);
}

/**
 * Cuenta materiales con stock bajo
 *
 * @param materials - Array de materiales
 * @returns Cantidad de materiales con stock bajo o crítico
 */
export function countLowStockMaterials(materials: Material[]): number {
  return materials.filter((m) => m.is_active && m.current_stock <= m.min_stock)
    .length;
}

/**
 * Obtiene materiales con stock bajo
 *
 * @param materials - Array de materiales
 * @param limit - Cantidad máxima a retornar (default: 5)
 * @returns Array de materiales con stock bajo ordenados por criticidad
 */
export function getLowStockMaterials(materials: Material[], limit: number = 5) {
  return materials
    .filter((m) => m.is_active && m.current_stock <= m.min_stock)
    .sort((a, b) => {
      // Ordenar por porcentaje de stock restante (más críticos primero)
      const percentA = a.min_stock > 0 ? a.current_stock / a.min_stock : 0;
      const percentB = b.min_stock > 0 ? b.current_stock / b.min_stock : 0;
      return percentA - percentB;
    })
    .slice(0, limit)
    .map((m) => ({
      id: m.id,
      name: m.name,
      stock: m.current_stock,
      minStock: m.min_stock,
      category: m.category,
      unit: m.unit,
    }));
}

/**
 * Cuenta clientes activos
 *
 * @param clients - Array de clientes
 * @returns Cantidad de clientes activos
 */
export function countActiveClients(clients: Client[]): number {
  return clients.filter((c) => c.is_active).length;
}

/**
 * Cuenta boletas del día actual
 *
 * @param tickets - Array de boletas
 * @returns Cantidad de boletas creadas hoy
 */
export function countTodayTickets(tickets: Ticket[]): number {
  const today = new Date().toISOString().split("T")[0];
  return tickets.filter(
    (t) => t.created_at.startsWith(today) && t.status !== "cancelada"
  ).length;
}

/**
 * Calcula el total de ventas del día (egresos = ventas)
 *
 * @param tickets - Array de boletas
 * @param currency - Moneda a calcular
 * @returns Total de ventas en la moneda especificada
 */
export function calculateTodaySales(
  tickets: Ticket[],
  currency: "ARS" | "USD"
): number {
  const today = new Date().toISOString().split("T")[0];
  return tickets
    .filter(
      (t) =>
        t.ticket_type === "egreso" &&
        t.status !== "cancelada" &&
        t.currency === currency &&
        t.created_at.startsWith(today)
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);
}

/**
 * Calcula el total de compras del día (ingresos = compras)
 *
 * @param tickets - Array de boletas
 * @param currency - Moneda a calcular
 * @returns Total de compras en la moneda especificada
 */
export function calculateTodayPurchases(
  tickets: Ticket[],
  currency: "ARS" | "USD"
): number {
  const today = new Date().toISOString().split("T")[0];
  return tickets
    .filter(
      (t) =>
        t.ticket_type === "ingreso" &&
        t.status !== "cancelada" &&
        t.currency === currency &&
        t.created_at.startsWith(today)
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);
}

/**
 * Obtiene las transacciones más recientes con información completa
 *
 * @param tickets - Array de boletas
 * @param ticketItems - Array de items de boletas
 * @param clients - Array de clientes
 * @param materials - Array de materiales
 * @param limit - Cantidad máxima a retornar (default: 5)
 * @returns Array de transacciones con información completa
 */
export function getRecentTransactions(
  tickets: Ticket[],
  ticketItems: TicketItem[],
  clients: Client[],
  materials: Material[],
  limit: number = 5
) {
  // Ordenar tickets por fecha descendente
  const sortedTickets = [...tickets]
    .filter((t) => t.status !== "cancelada")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, limit);

  return sortedTickets.map((ticket) => {
    // Encontrar el cliente
    const client = clients.find((c) => c.id === ticket.client_id);

    // Encontrar los items del ticket
    const items = ticketItems.filter((item) => item.ticket_id === ticket.id);

    // Obtener el primer material (para mostrar)
    const firstItem = items[0];
    const material = firstItem
      ? materials.find((m) => m.id === firstItem.material_id)
      : null;

    // Determinar el nombre del material a mostrar
    let materialName = "N/A";
    if (items.length > 1) {
      materialName = `${items.length} materiales`;
    } else if (material) {
      materialName = material.name;
    }

    return {
      id: ticket.id,
      ticketNumber: ticket.ticket_number,
      type: ticket.ticket_type === "egreso" ? "Venta" : "Compra",
      client: getClientDisplayName(client),
      clientId: ticket.client_id,
      material: materialName,
      amount: ticket.total_amount || 0,
      currency: ticket.currency,
      status: ticket.status,
      createdAt: ticket.created_at,
    };
  });
}

/**
 * Calcula estadísticas agregadas para el dashboard
 *
 * @param data - Objeto con todos los datos necesarios
 * @returns Objeto con todas las estadísticas calculadas
 */
export function calculateDashboardStats(data: {
  cashMovements: CashMovement[];
  materials: Material[];
  clients: Client[];
  tickets: Ticket[];
  ticketItems: TicketItem[];
}) {
  const { cashMovements, materials, clients, tickets, ticketItems } = data;

  return {
    // Balances de caja
    cajaPesos: calculateCashBalance(cashMovements, "ARS"),
    cajaDolares: calculateCashBalance(cashMovements, "USD"),

    // Estadísticas de materiales
    materialesStock: materials.filter((m) => m.is_active).length,
    materialesStockBajo: countLowStockMaterials(materials),

    // Estadísticas de clientes
    clientesActivos: countActiveClients(clients),

    // Estadísticas de boletas de hoy
    boletasHoy: countTodayTickets(tickets),
    ventasHoyARS: calculateTodaySales(tickets, "ARS"),
    ventasHoyUSD: calculateTodaySales(tickets, "USD"),
    comprasHoyARS: calculateTodayPurchases(tickets, "ARS"),
    comprasHoyUSD: calculateTodayPurchases(tickets, "USD"),

    // Transacciones recientes
    recentTransactions: getRecentTransactions(
      tickets,
      ticketItems,
      clients,
      materials,
      5
    ),

    // Materiales con stock bajo
    lowStockMaterials: getLowStockMaterials(materials, 3),
  };
}

/**
 * Calcula el porcentaje de cambio entre dos valores
 *
 * @param current - Valor actual
 * @param previous - Valor anterior
 * @returns Porcentaje de cambio (positivo o negativo)
 */
export function calculatePercentageChange(
  current: number,
  previous: number
): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Formatea el porcentaje de cambio para mostrar
 *
 * @param percentage - Porcentaje a formatear
 * @returns String formateado con signo
 */
export function formatPercentageChange(percentage: number): string {
  const sign = percentage >= 0 ? "+" : "";
  return `${sign}${percentage.toFixed(1)}%`;
}

/**
 * Obtiene el ícono de tendencia según el porcentaje
 *
 * @param percentage - Porcentaje de cambio
 * @returns "up" o "down"
 */
export function getTrendIcon(percentage: number): "up" | "down" {
  return percentage >= 0 ? "up" : "down";
}
