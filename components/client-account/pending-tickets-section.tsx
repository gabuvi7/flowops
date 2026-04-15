"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, FileText, Eye, Loader2, AlertCircle, Info } from "lucide-react";
import { PricingService } from "@/lib/services";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { useUpdateTicketStatusMutation } from "@/hooks/queries/use-tickets-query";
import { useClientAccountSummaryQuery } from "@/hooks/queries/use-client-account-query";
import { TicketDetailModal } from "./ticket-detail-modal";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { logger } from "@/lib/logger";

interface PendingTicket {
  id: string;
  ticket_number: string;
  ticket_type: string;
  total_amount: number;
  currency: "ARS" | "USD";
  created_at: string;
  status: string;
  paid_with_credit?: boolean;
}

interface PendingTicketsSectionProps {
  clientId: string;
}

export function PendingTicketsSection({
  clientId,
}: PendingTicketsSectionProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { showSuccess } = useErrorHandler();
  const updateTicketMutation = useUpdateTicketStatusMutation();

  // Obtener balance del cliente para verificar crédito
  const { data: summary } = useClientAccountSummaryQuery(clientId);

  // Query para obtener boletas pendientes del cliente
  const { data: pendingTickets = [], isLoading } = useQuery({
    queryKey: queryKeys.ticketsByClient(clientId),
    queryFn: async () => {
      const supabase = createClient();

      logger.info("Obteniendo boletas pendientes del cliente", { clientId });

      const { data, error } = await supabase
        .from("tickets")
        .select("id, ticket_number, ticket_type, total_amount, currency, created_at, status, paid_with_credit")
        .eq("client_id", clientId)
        .eq("status", "pendiente")
        .order("created_at", { ascending: false });

      if (error) {
        logger.error("Error al obtener boletas pendientes", error);
        throw error;
      }

      logger.info("Boletas pendientes obtenidas", {
        count: data?.length || 0,
      });

      return (data || []) as PendingTicket[];
    },
    enabled: !!clientId,
    // Siempre obtener datos frescos para boletas pendientes
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  // Calcular crédito disponible del cliente
  const creditARS = summary?.balanceARS && summary.balanceARS < 0 ? Math.abs(summary.balanceARS) : 0;
  const creditUSD = summary?.balanceUSD && summary.balanceUSD < 0 ? Math.abs(summary.balanceUSD) : 0;

  const handleMarkAsPaid = async (ticketId: string, ticketNumber: string) => {
    try {
      await updateTicketMutation.mutateAsync({
        id: ticketId,
        status: "pagada",
        paymentDate: new Date().toISOString(),
      });

      showSuccess(`Boleta ${ticketNumber} marcada como pagada`);
    } catch (error) {
      // Error manejado por el mutation
    }
  };

  const handleViewDetails = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTicketId(null);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Boletas Pendientes de Pago
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (pendingTickets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Boletas Pendientes de Pago
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 border rounded-md bg-muted/50">
            <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-2" />
            <p className="text-sm text-muted-foreground">
              No hay boletas pendientes de pago
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              El cliente está al día con sus pagos
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Agrupar por moneda
  const ticketsARS = pendingTickets.filter((t) => t.currency === "ARS");
  const ticketsUSD = pendingTickets.filter((t) => t.currency === "USD");

  const totalARS = ticketsARS.reduce((sum, t) => sum + t.total_amount, 0);
  const totalUSD = ticketsUSD.reduce((sum, t) => sum + t.total_amount, 0);

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Boletas Pendientes de Pago
            </CardTitle>
            <div className="flex items-center gap-4">
              {totalARS > 0 && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Total ARS</p>
                  <p className="text-sm font-bold text-red-600">
                    {PricingService.formatCurrency(totalARS, "ARS")}
                  </p>
                </div>
              )}
              {totalUSD > 0 && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Total USD</p>
                  <p className="text-sm font-bold text-red-600">
                    {PricingService.formatCurrency(totalUSD, "USD")}
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Mostrar alerta si hay crédito disponible */}
          {(creditARS > 0 || creditUSD > 0) && pendingTickets.length > 0 && (
            <Alert className="mb-4 border-blue-200 bg-blue-50 dark:bg-blue-950/30">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm text-blue-700 dark:text-blue-300">
                <strong>Crédito disponible:</strong>{" "}
                {creditARS > 0 && PricingService.formatCurrency(creditARS, "ARS")}
                {creditARS > 0 && creditUSD > 0 && " y "}
                {creditUSD > 0 && PricingService.formatCurrency(creditUSD, "USD")}.
                Las nuevas boletas usarán este crédito automáticamente.
              </AlertDescription>
            </Alert>
          )}
          <div className="space-y-3">
            {pendingTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* Número de boleta */}
                  <div>
                    <p className="font-mono font-semibold text-sm">
                      {ticket.ticket_number}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(ticket.created_at).toLocaleDateString("es-AR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  {/* Moneda */}
                  <Badge
                    variant="outline"
                    className={
                      ticket.currency === "ARS"
                        ? "text-xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300"
                        : "text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300"
                    }
                  >
                    {ticket.currency}
                  </Badge>

                  {/* Monto */}
                  <div className="text-right flex-1">
                    <p className="font-bold text-red-600">
                      {PricingService.formatCurrency(
                        ticket.total_amount,
                        ticket.currency
                      )}
                    </p>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDetails(ticket.id)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Ver
                  </Button>
                  {/* Solo mostrar botón si la boleta NO fue cubierta por crédito */}
                  {!ticket.paid_with_credit && (
                    <Button
                      size="sm"
                      onClick={() =>
                        handleMarkAsPaid(ticket.id, ticket.ticket_number)
                      }
                      disabled={updateTicketMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {updateTicketMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Marcando...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Marcar Pagada
                        </>
                      )}
                    </Button>
                  )}
                  {ticket.paid_with_credit && (
                    <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                      Cubierta con crédito
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Modal de Detalle */}
      <TicketDetailModal
        ticketId={selectedTicketId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        canMarkAsPaid={true}
      />
    </>
  );
}
