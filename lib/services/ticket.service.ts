/**
 * Servicio de Lógica de Boletas (Tickets)
 *
 * Contiene toda la lógica de negocio relacionada con boletas:
 * generación de números, validaciones, transformaciones, etc.
 *
 * @module services/ticket
 */

import type { Database } from "@/types/database";

type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
type TicketType = "ingreso" | "egreso";
type TicketStatus = "pendiente" | "pagada" | "cancelada";

/**
 * Genera el próximo número de boleta basado en el tipo
 *
 * @param existingTickets - Array de boletas existentes del mismo tipo
 * @param type - Tipo de boleta (ingreso o egreso)
 * @returns Número de boleta formateado
 *
 * @example
 * ```typescript
 * const tickets = [{ ticket_number: "00004148" }, { ticket_number: "00004149" }];
 * const nextNumber = generateTicketNumber(tickets, 'ingreso');
 * // Returns: "00004150"
 * ```
 */
export function generateTicketNumber(
  existingTickets: Array<{ ticket_number: string }>,
  type: TicketType
): string {
  // Configuración de formato por tipo de boleta
  const config = {
    ingreso: { padding: 8, startingNumber: 4147 },
    egreso: { padding: 6, startingNumber: 1627 },
  };

  const { padding, startingNumber } = config[type];

  if (existingTickets.length === 0) {
    return (startingNumber + 1).toString().padStart(padding, "0");
  }

  // Extraer números y encontrar el máximo
  const numbers = existingTickets
    .map((ticket) => parseInt(ticket.ticket_number, 10))
    .filter((num) => !isNaN(num));

  const maxNumber = Math.max(...numbers, startingNumber);
  const nextNumber = maxNumber + 1;

  return nextNumber.toString().padStart(padding, "0");
}

/**
 * Valida que un número de boleta tenga el formato correcto
 *
 * @param ticketNumber - Número de boleta a validar
 * @param type - Tipo de boleta
 * @returns true si el formato es válido
 */
export function isValidTicketNumber(
  ticketNumber: string,
  type: TicketType
): boolean {
  const expectedLength = type === "ingreso" ? 8 : 6;

  // Debe tener el largo correcto y ser solo números
  return ticketNumber.length === expectedLength && /^\d+$/.test(ticketNumber);
}

/**
 * Determina si una boleta está vencida
 *
 * @param ticket - Objeto de boleta
 * @param daysThreshold - Días para considerar vencida (default: 30)
 * @returns true si está vencida
 */
export function isTicketOverdue(
  ticket: { status: string; created_at: string },
  daysThreshold: number = 30
): boolean {
  if (ticket.status !== "pendiente") {
    return false;
  }

  const createdDate = new Date(ticket.created_at);
  const now = new Date();
  const daysDiff = Math.floor(
    (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  return daysDiff > daysThreshold;
}

/**
 * Calcula la antigüedad de una boleta en días
 *
 * @param createdAt - Fecha de creación
 * @returns Número de días desde la creación
 */
export function getTicketAge(createdAt: string): number {
  const created = new Date(createdAt);
  const now = new Date();

  return Math.floor(
    (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24)
  );
}

/**
 * Filtra boletas por criterios múltiples
 *
 * @param tickets - Array de boletas
 * @param filters - Objeto con filtros opcionales
 * @returns Array de boletas filtradas
 */
export function filterTickets(
  tickets: Ticket[],
  filters: {
    type?: TicketType | "all";
    status?: TicketStatus | "all";
    currency?: "ARS" | "USD" | "all";
    clientId?: string;
    searchTerm?: string;
    dateFrom?: string;
    dateTo?: string;
  }
): Ticket[] {
  return tickets.filter((ticket) => {
    // Filtro por tipo
    if (
      filters.type &&
      filters.type !== "all" &&
      ticket.ticket_type !== filters.type
    ) {
      return false;
    }

    // Filtro por estado
    if (
      filters.status &&
      filters.status !== "all" &&
      ticket.status !== filters.status
    ) {
      return false;
    }

    // Filtro por moneda
    if (
      filters.currency &&
      filters.currency !== "all" &&
      ticket.currency !== filters.currency
    ) {
      return false;
    }

    // Filtro por cliente
    if (filters.clientId && ticket.client_id !== filters.clientId) {
      return false;
    }

    // Filtro por término de búsqueda (número de boleta), sin distinguir mayúsculas
    const searchNormalized = filters.searchTerm?.trim().toLowerCase();
    if (
      searchNormalized &&
      !ticket.ticket_number.toLowerCase().includes(searchNormalized)
    ) {
      return false;
    }

    // Filtro por rango de fechas
    if (filters.dateFrom && ticket.created_at < filters.dateFrom) {
      return false;
    }

    if (filters.dateTo && ticket.created_at > filters.dateTo) {
      return false;
    }

    return true;
  });
}

/**
 * Obtiene un resumen de boletas (para dashboard)
 *
 * @param tickets - Array de boletas
 * @returns Objeto con estadísticas
 */
export function getTicketsSummary(tickets: Ticket[]) {
  const totalTickets = tickets.length;
  const pendingTickets = tickets.filter((t) => t.status === "pendiente").length;
  const paidTickets = tickets.filter((t) => t.status === "pagada").length;
  const canceledTickets = tickets.filter(
    (t) => t.status === "cancelada"
  ).length;

  const totalAmountARS = tickets
    .filter((t) => t.currency === "ARS" && t.status !== "cancelada")
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const totalAmountUSD = tickets
    .filter((t) => t.currency === "USD" && t.status !== "cancelada")
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const pendingAmountARS = tickets
    .filter((t) => t.currency === "ARS" && t.status === "pendiente")
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const pendingAmountUSD = tickets
    .filter((t) => t.currency === "USD" && t.status === "pendiente")
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  return {
    totalTickets,
    pendingTickets,
    paidTickets,
    canceledTickets,
    totalAmountARS,
    totalAmountUSD,
    pendingAmountARS,
    pendingAmountUSD,
  };
}

/**
 * Calcula estadísticas de tickets para el componente TicketSummary
 *
 * @param tickets - Array de tickets
 * @returns Objeto con estadísticas calculadas
 */
export function calculateTicketStats(tickets: Ticket[]) {
  const totalTickets = tickets.length;
  const totalIngresos = tickets.filter(
    (t) => t.ticket_type === "ingreso"
  ).length;
  const totalEgresos = tickets.filter((t) => t.ticket_type === "egreso").length;

  // Total de ventas PAGADAS (egresos)
  const totalSalesARS = tickets
    .filter(
      (t) =>
        t.ticket_type === "egreso" &&
        t.currency === "ARS" &&
        t.status === "pagada"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const totalSalesUSD = tickets
    .filter(
      (t) =>
        t.ticket_type === "egreso" &&
        t.currency === "USD" &&
        t.status === "pagada"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  // Total de compras PAGADAS (ingresos)
  const totalPurchasesARS = tickets
    .filter(
      (t) =>
        t.ticket_type === "ingreso" &&
        t.currency === "ARS" &&
        t.status === "pagada"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const totalPurchasesUSD = tickets
    .filter(
      (t) =>
        t.ticket_type === "ingreso" &&
        t.currency === "USD" &&
        t.status === "pagada"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  // Pendientes de cobro (ventas pendientes)
  const pendingCollectionARS = tickets
    .filter(
      (t) =>
        t.ticket_type === "egreso" &&
        t.currency === "ARS" &&
        t.status === "pendiente"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const pendingCollectionUSD = tickets
    .filter(
      (t) =>
        t.ticket_type === "egreso" &&
        t.currency === "USD" &&
        t.status === "pendiente"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  // Pendientes de pago (compras pendientes)
  const pendingPaymentARS = tickets
    .filter(
      (t) =>
        t.ticket_type === "ingreso" &&
        t.currency === "ARS" &&
        t.status === "pendiente"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  const pendingPaymentUSD = tickets
    .filter(
      (t) =>
        t.ticket_type === "ingreso" &&
        t.currency === "USD" &&
        t.status === "pendiente"
    )
    .reduce((sum, t) => sum + (t.total_amount || 0), 0);

  // Total de comisiones generadas (boletas pagadas con comisión)
  const totalCommissionsARS = tickets
    .filter(
      (t) =>
        t.currency === "ARS" &&
        t.status === "pagada" &&
        (t.commission_amount || 0) > 0
    )
    .reduce((sum, t) => sum + (t.commission_amount || 0), 0);

  const totalCommissionsUSD = tickets
    .filter(
      (t) =>
        t.currency === "USD" &&
        t.status === "pagada" &&
        (t.commission_amount || 0) > 0
    )
    .reduce((sum, t) => sum + (t.commission_amount || 0), 0);

  return {
    totalTickets,
    totalIngresos,
    totalEgresos,
    totalSalesARS,
    totalSalesUSD,
    totalPurchasesARS,
    totalPurchasesUSD,
    pendingCollectionARS,
    pendingCollectionUSD,
    pendingPaymentARS,
    pendingPaymentUSD,
    totalCommissionsARS,
    totalCommissionsUSD,
  };
}

/**
 * Formatea el tipo de boleta para mostrar
 *
 * @param type - Tipo de boleta
 * @returns String formateado
 */
export function formatTicketType(type: TicketType): string {
  const labels = {
    ingreso: "Ingreso (Compra)",
    egreso: "Egreso (Venta)",
  };

  return labels[type] || type;
}

/**
 * Formatea el estado de boleta para mostrar
 *
 * @param status - Estado de la boleta
 * @returns String formateado
 */
export function formatTicketStatus(status: TicketStatus): string {
  const labels = {
    pendiente: "Pendiente",
    pagada: "Pagada",
    cancelada: "Cancelada",
  };

  return labels[status] || status;
}

/**
 * Obtiene el color del badge según el estado
 *
 * @param status - Estado de la boleta
 * @returns Clase de color para el badge
 */
export function getStatusBadgeColor(status: TicketStatus): string {
  const colors = {
    pendiente: "bg-yellow-100 text-yellow-800",
    pagada: "bg-green-100 text-green-800",
    cancelada: "bg-red-100 text-red-800",
  };

  return colors[status] || "bg-gray-100 text-gray-800";
}
