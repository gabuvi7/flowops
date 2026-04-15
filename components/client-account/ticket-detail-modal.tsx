"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  CalendarDays,
  User,
  CreditCard,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Ban,
  Printer,
} from "lucide-react";
import { PricingService } from "@/lib/services";
import {
  useTicketQuery,
  useUpdateTicketStatusMutation,
} from "@/hooks/queries/use-tickets-query";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { getClientDisplayName } from "@/lib/utils";
import { useBranding } from "@/components/i18n/branding-provider";

interface TicketDetailModalProps {
  ticketId: string | null;
  isOpen: boolean;
  onClose: () => void;
  canMarkAsPaid?: boolean;
}

export function TicketDetailModal({
  ticketId,
  isOpen,
  onClose,
  canMarkAsPaid = false,
}: TicketDetailModalProps) {
  const { branding } = useBranding();
  const {
    data: ticket,
    isLoading,
  } = useTicketQuery(ticketId ?? "");
  const { handleError, showSuccess } = useErrorHandler();
  const updateTicketMutation = useUpdateTicketStatusMutation();

  const handleMarkAsPaid = async () => {
    if (!ticket) return;

    try {
      await updateTicketMutation.mutateAsync({
        id: ticket.id,
        status: "pagada",
        paymentDate: new Date().toISOString(),
      });

      showSuccess("Boleta marcada como pagada exitosamente");
      onClose();
    } catch (error) {
      handleError(error);
    }
  };

  const handlePrint = () => {
    if (!ticket) return;

    const clientName = ticket.client
      ? getClientDisplayName(ticket.client)
      : "—";

    const statusLabel =
      ticket.status === "pagada"
        ? "PAGADA"
        : ticket.status === "pendiente"
        ? "PENDIENTE"
        : "CANCELADA";

    const ticketTypeLabel =
      ticket.ticket_type === "egreso" ? "EGRESO (VENTA)" : "INGRESO (COMPRA)";

    const currencySymbol = ticket.currency === "USD" ? "U$S" : "$";

    const fmtCurrency = (value: number) =>
      PricingService.formatCurrency(value, ticket.currency);

    const fmtDate = (date: string) =>
      new Date(date).toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

    const itemsHTML = (ticket.ticket_items ?? [])
      .map(
        (item) => `
        <tr>
          <td style="padding:8px 12px; border-bottom:1px solid #e5e7eb;">
            <strong>${item.material?.name ?? ""}</strong>
            <br><small style="color:#6b7280;">${item.material?.unit ?? ""}</small>
          </td>
          <td style="padding:8px 12px; border-bottom:1px solid #e5e7eb; text-align:right;">
            ${item.quantity.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 3 })}
          </td>
          <td style="padding:8px 12px; border-bottom:1px solid #e5e7eb; text-align:right;">
            ${currencySymbol} ${fmtCurrency(item.unit_price)}
          </td>
          <td style="padding:8px 12px; border-bottom:1px solid #e5e7eb; text-align:right;">
            ${item.discount_percentage > 0 ? `<span style="color:#dc2626;">-${item.discount_percentage}%</span>` : "—"}
          </td>
          <td style="padding:8px 12px; border-bottom:1px solid #e5e7eb; text-align:right; font-weight:600;">
            ${currencySymbol} ${fmtCurrency(item.line_total)}
          </td>
        </tr>`
      )
      .join("");

    const printHTML = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Boleta ${ticket.ticket_number}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            color: #111827;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
          }
          @media print {
            body { padding: 20px; }
            .no-print { display: none !important; }
          }

          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            padding-bottom: 24px;
            border-bottom: 2px solid #111827;
            margin-bottom: 24px;
          }
          .company-name {
            font-size: 22px;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .company-subtitle {
            font-size: 12px;
            color: #6b7280;
            margin-top: 2px;
          }
          .ticket-number {
            font-size: 28px;
            font-weight: 800;
            font-family: 'Courier New', monospace;
            text-align: right;
          }
          .ticket-type {
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 1px;
            text-transform: uppercase;
            text-align: right;
            padding: 3px 10px;
            border-radius: 4px;
            display: inline-block;
            margin-top: 4px;
            ${ticket.ticket_type === "egreso"
              ? "background:#f3e8ff; color:#7c3aed;"
              : "background:#dbeafe; color:#2563eb;"
            }
          }

          .status-badge {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1px;
            padding: 4px 12px;
            border-radius: 4px;
            display: inline-block;
            ${ticket.status === "pagada"
              ? "background:#d1fae5; color:#065f46;"
              : ticket.status === "pendiente"
              ? "background:#fef3c7; color:#92400e;"
              : "background:#fee2e2; color:#991b1b;"
            }
          }

          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 28px;
          }
          .info-item label {
            font-size: 10px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #6b7280;
            display: block;
            margin-bottom: 2px;
          }
          .info-item p {
            font-size: 14px;
            font-weight: 500;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th {
            padding: 10px 12px;
            text-align: left;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #6b7280;
            border-bottom: 2px solid #e5e7eb;
            background: #f9fafb;
          }
          th:not(:first-child) { text-align: right; }

          .totals {
            border-top: 2px solid #111827;
            padding-top: 16px;
            margin-top: 8px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
            font-size: 14px;
          }
          .total-row.grand-total {
            font-size: 20px;
            font-weight: 800;
            padding-top: 8px;
          }

          .footer {
            margin-top: 48px;
            padding-top: 16px;
            border-top: 1px solid #e5e7eb;
            display: flex;
            justify-content: space-between;
            color: #9ca3af;
            font-size: 11px;
          }

          .notes {
            background: #f9fafb;
            border: 1px dashed #d1d5db;
            border-radius: 6px;
            padding: 12px 16px;
            margin-bottom: 24px;
            font-size: 13px;
          }
          .notes label {
            font-size: 10px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #6b7280;
            display: block;
            margin-bottom: 4px;
          }

          .print-btn {
            position: fixed;
            bottom: 24px;
            right: 24px;
            padding: 12px 24px;
            background: #111827;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          }
          .print-btn:hover { background: #374151; }
        </style>
      </head>
      <body>
        <!-- Header -->
        <div class="header">
          <div>
            <div class="company-name">${branding.productName}</div>
            <div class="company-subtitle">${branding.appSubtitle}</div>
          </div>
          <div style="text-align:right;">
            <div class="ticket-number">${ticket.ticket_number}</div>
            <div class="ticket-type">${ticketTypeLabel}</div>
          </div>
        </div>

        <!-- Info -->
        <div class="info-grid">
          <div class="info-item">
            <label>Estado</label>
            <p><span class="status-badge">${statusLabel}</span></p>
          </div>
          <div class="info-item">
            <label>Moneda</label>
            <p>${ticket.currency === "USD" ? "Dólares (USD)" : "Pesos Argentinos (ARS)"}</p>
          </div>
          <div class="info-item">
            <label>Cliente</label>
            <p>${clientName}</p>
          </div>
          <div class="info-item">
            <label>Fecha de Emisión</label>
            <p>${fmtDate(ticket.created_at)}</p>
          </div>
          ${ticket.payment_date ? `
          <div class="info-item">
            <label>Fecha de Pago</label>
            <p>${fmtDate(ticket.payment_date)}</p>
          </div>` : ""}
          ${(ticket as any).paid_with_credit ? `
          <div class="info-item">
            <label>Método de Pago</label>
            <p style="color:#b45309; font-weight:600;">Pagada con crédito</p>
          </div>` : ""}
        </div>

        <!-- Notas -->
        ${ticket.notes ? `
        <div class="notes">
          <label>Notas</label>
          ${ticket.notes}
        </div>` : ""}

        <!-- Items -->
        <table>
          <thead>
            <tr>
              <th>Material</th>
              <th>Cantidad</th>
              <th>Precio Unit.</th>
              <th>Desc.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <!-- Totales -->
        <div class="totals">
          ${ticket.discount_amount > 0 ? `
          <div class="total-row">
            <span>Subtotal</span>
            <span>${currencySymbol} ${fmtCurrency(ticket.subtotal)}</span>
          </div>
          <div class="total-row" style="color:#dc2626;">
            <span>Descuento (${ticket.discount_percentage}%)</span>
            <span>- ${currencySymbol} ${fmtCurrency(ticket.discount_amount)}</span>
          </div>` : ""}
          <div class="total-row grand-total">
            <span>TOTAL</span>
            <span>${currencySymbol} ${fmtCurrency(ticket.total_amount)}</span>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <span>${branding.productName} - Boleta generada el ${new Date().toLocaleDateString("es-AR")}</span>
          <span>${ticket.ticket_number}</span>
        </div>

        <!-- Print Button (no-print) -->
        <button class="print-btn no-print" onclick="window.print()">
          🖨️ Imprimir
        </button>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printHTML);
      printWindow.document.close();
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pagada":
        return {
          label: "Pagada",
          icon: <CheckCircle className="w-4 h-4" />,
          className:
            "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
        };
      case "pendiente":
        return {
          label: "Pendiente",
          icon: <Clock className="w-4 h-4" />,
          className:
            "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
        };
      case "cancelada":
        return {
          label: "Cancelada",
          icon: <Ban className="w-4 h-4" />,
          className:
            "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
        };
      default:
        return {
          label: status,
          icon: null,
          className: "",
        };
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString("es-AR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (!isOpen) return null;

  const statusConfig = ticket ? getStatusConfig(ticket.status) : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        {isLoading ? (
          <>
            <DialogTitle className="sr-only">Cargando boleta</DialogTitle>
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          </>
        ) : ticket ? (
          <>
            {/* Header con color según tipo */}
            <div
              className={`px-6 pt-6 pb-4 border-b ${
                ticket.ticket_type === "egreso"
                  ? "bg-gradient-to-r from-purple-50 to-white dark:from-purple-950/30 dark:to-background"
                  : "bg-gradient-to-r from-blue-50 to-white dark:from-blue-950/30 dark:to-background"
              }`}
            >
              <DialogHeader className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        ticket.ticket_type === "egreso"
                          ? "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                      }`}
                    >
                      {ticket.ticket_type === "egreso" ? (
                        <ArrowUpRight className="w-5 h-5" />
                      ) : (
                        <ArrowDownLeft className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <DialogTitle className="text-xl font-bold tracking-tight">
                        {ticket.ticket_number}
                      </DialogTitle>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {ticket.ticket_type === "egreso"
                          ? "Egreso (Venta)"
                          : "Ingreso (Compra)"}
                      </p>
                    </div>
                  </div>
                  {statusConfig && (
                    <Badge
                      variant="outline"
                      className={`px-3 py-1 text-sm font-medium gap-1.5 ${statusConfig.className}`}
                    >
                      {statusConfig.icon}
                      {statusConfig.label}
                    </Badge>
                  )}
                </div>
              </DialogHeader>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Monto total destacado */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {ticket.currency === "USD" ? "U$S " : "$ "}
                    {PricingService.formatCurrency(
                      ticket.total_amount,
                      ticket.currency
                    )}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={`text-sm px-3 py-1 ${
                    ticket.currency === "ARS"
                      ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300"
                      : "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300"
                  }`}
                >
                  {ticket.currency}
                </Badge>
              </div>

              {/* Detalles en grid */}
              <div className="grid grid-cols-2 gap-4">
                {ticket.client && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <User className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Cliente
                      </p>
                      <p className="text-sm font-semibold mt-0.5">
                        {getClientDisplayName(ticket.client)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <CalendarDays className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Fecha de Creación
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {formatDate(ticket.created_at)}
                    </p>
                  </div>
                </div>

                {ticket.payment_date && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20">
                    <CreditCard className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Fecha de Pago
                      </p>
                      <p className="text-sm font-semibold mt-0.5">
                        {formatDate(ticket.payment_date)}
                      </p>
                    </div>
                  </div>
                )}

                {(ticket as any).paid_with_credit && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/20">
                    <Receipt className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Método de Pago
                      </p>
                      <p className="text-sm font-semibold mt-0.5 text-amber-700 dark:text-amber-400">
                        Pagada con crédito
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Notas */}
              {ticket.notes && (
                <div className="p-3 rounded-lg bg-muted/30 border border-dashed">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">
                    Notas
                  </p>
                  <p className="text-sm">{ticket.notes}</p>
                </div>
              )}

              {/* Info de cancelación */}
              {ticket.status === "cancelada" &&
                (ticket as any).cancelled_reason && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/30 dark:border-red-800">
                    <p className="text-xs text-red-600 font-medium uppercase tracking-wider mb-1">
                      Motivo de Cancelación
                    </p>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      {(ticket as any).cancelled_reason}
                    </p>
                    {(ticket as any).cancelled_at && (
                      <p className="text-xs text-red-500 mt-2">
                        Cancelada el{" "}
                        {formatDateTime((ticket as any).cancelled_at)}
                      </p>
                    )}
                  </div>
                )}

              {/* Items de la boleta */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-semibold text-sm">
                    Items ({ticket.ticket_items?.length ?? 0})
                  </h3>
                </div>
                <div className="rounded-lg border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="text-xs font-semibold uppercase tracking-wider">
                          Material
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">
                          Cant.
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">
                          Precio Unit.
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">
                          Desc.
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">
                          Total
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(ticket.ticket_items ?? []).map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <p className="font-medium text-sm">
                              {item.material?.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {item.material?.unit}
                            </p>
                          </TableCell>
                          <TableCell className="text-right tabular-nums text-sm">
                            {item.quantity.toLocaleString("es-AR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 3,
                            })}
                          </TableCell>
                          <TableCell className="text-right tabular-nums text-sm">
                            {PricingService.formatCurrency(
                              item.unit_price,
                              ticket.currency
                            )}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {item.discount_percentage > 0 ? (
                              <span className="text-red-600 font-medium">
                                -{item.discount_percentage}%
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums text-sm">
                            {PricingService.formatCurrency(
                              item.line_total,
                              ticket.currency
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Totales */}
              <div className="rounded-lg border p-4 space-y-2">
                {ticket.discount_amount > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="tabular-nums">
                        {PricingService.formatCurrency(
                          ticket.subtotal,
                          ticket.currency
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-600">
                        Descuento ({ticket.discount_percentage}%)
                      </span>
                      <span className="text-red-600 tabular-nums">
                        -
                        {PricingService.formatCurrency(
                          ticket.discount_amount,
                          ticket.currency
                        )}
                      </span>
                    </div>
                    <div className="border-t my-2" />
                  </>
                )}
                <div className="flex justify-between items-center">
                  <span className="font-bold text-base">TOTAL</span>
                  <span className="font-bold text-lg tabular-nums">
                    {ticket.currency === "USD" ? "U$S " : "$ "}
                    {PricingService.formatCurrency(
                      ticket.total_amount,
                      ticket.currency
                    )}
                  </span>
                </div>
              </div>

              {/* Acciones */}
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="outline" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-2" />
                  Imprimir
                </Button>

                <Button variant="outline" onClick={onClose}>
                  Cerrar
                </Button>

                {canMarkAsPaid && ticket.status === "pendiente" && (
                  <Button
                    onClick={handleMarkAsPaid}
                    disabled={updateTicketMutation.isPending}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    {updateTicketMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Marcando...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Marcar como Pagada
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            <DialogTitle className="sr-only">Error al cargar boleta</DialogTitle>
            <div className="text-center py-16 px-6">
              <XCircle className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground font-medium">
                No se pudo cargar la información de la boleta
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
