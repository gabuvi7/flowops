/**
 * Servicios de Lógica de Negocio
 *
 * Punto de entrada centralizado para todos los servicios de lógica de negocio.
 *
 * @example
 * ```typescript
 * import { PricingService, TicketService, CashService, DashboardService } from '@/lib/services';
 *
 * const total = PricingService.calculateLineTotal(10, 100, 5);
 * const ticketNumber = TicketService.generateTicketNumber(tickets, 'ingreso');
 * const stats = DashboardService.calculateDashboardStats(data);
 * ```
 */

// Re-exportar todos los servicios como namespaces
import * as PricingService from "./pricing.service";
import * as TicketService from "./ticket.service";
import * as CashService from "./cash.service";
import * as DashboardService from "./dashboard.service";
import * as ReportService from "./report.service";
import * as ExportService from "./export.service";

export {
  PricingService,
  TicketService,
  CashService,
  DashboardService,
  ReportService,
  ExportService,
};

// También exportar funciones individuales para mayor flexibilidad
export * from "./pricing.service";
export * from "./ticket.service";
export * from "./cash.service";
export * from "./dashboard.service";
export * from "./report.service";
export * from "./export.service";
