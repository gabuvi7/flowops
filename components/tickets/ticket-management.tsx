"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoadingState, ErrorState } from "@/components/shared";
import { usePermissions } from "@/hooks/use-permissions";

// React Query hooks
import {
  useTicketsQuery,
  useCreateTicketMutation,
  useUpdateTicketMutation,
  useUpdateTicketStatusMutation,
  useCancelTicketMutation,
} from "@/hooks/queries/use-tickets-query";
import { useMaterialsQuery } from "@/hooks/queries/use-materials-query";
import { useClientsQuery } from "@/hooks/queries/use-clients-query";

// Componentes modulares
import { TicketFilters } from "./ticket-filters";
import { TicketSummary } from "./ticket-summary";
import { TicketList } from "./ticket-list";
import { TicketForm } from "./ticket-form";
import { CancelTicketDialog } from "./cancel-ticket-dialog";

// Servicios
import { TicketService } from "@/lib/services";
import { PricingService } from "@/lib/services";
import { useAuth } from "@/components/auth-provider";

export function TicketManagement() {
  // Permisos
  const { can } = usePermissions();
  const { user } = useAuth();

  // React Query hooks
  const { data: tickets = [], isLoading: ticketsLoading } = useTicketsQuery();
  const { data: materials = [], isLoading: materialsLoading } =
    useMaterialsQuery();
  const { data: clients = [], isLoading: clientsLoading } = useClientsQuery();

  // Mutations
  const createTicketMutation = useCreateTicketMutation();
  const updateTicketMutation = useUpdateTicketMutation();
  const updateStatusMutation = useUpdateTicketStatusMutation();
  const cancelTicketMutation = useCancelTicketMutation();

  // Estado local
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<any>(null);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [ticketToCancel, setTicketToCancel] = useState<{
    id: string;
    number: string;
    amount: string;
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "ingreso" | "egreso">(
    "all"
  );
  const [filterStatus, setFilterStatus] = useState<
    "all" | "pendiente" | "pagada" | "cancelada"
  >("all");
  const [filterCurrency, setFilterCurrency] = useState<"all" | "ARS" | "USD">(
    "all"
  );

  // Filtrar tickets
  const filteredTickets = useMemo(() => {
    return TicketService.filterTickets(tickets, {
      searchTerm,
      type: filterType,
      status: filterStatus,
      currency: filterCurrency,
    });
  }, [tickets, searchTerm, filterType, filterStatus, filterCurrency]);

  // Calcular estadísticas
  const stats = useMemo(() => {
    return TicketService.calculateTicketStats(filteredTickets);
  }, [filteredTickets]);

  // Handlers
  const handleCreateTicket = (data: any) => {
    // Separar ticketData e items para el mutation
    const { items, ...ticketData } = data;

    createTicketMutation.mutate(
      { ticketData, items },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
        },
      }
    );
  };

  const handleEditRequest = (ticketId: string) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket || ticket.status !== "pendiente") return;
    setEditingTicket(ticket);
    setIsEditDialogOpen(true);
  };

  const handleUpdateTicket = (data: any) => {
    updateTicketMutation.mutate(
      {
        ticketId: data.ticketId,
        ticketData: data.ticketData,
        items: data.items,
      },
      {
        onSuccess: () => {
          setIsEditDialogOpen(false);
          setEditingTicket(null);
        },
      }
    );
  };

  const handleStatusChange = (
    ticketId: string,
    newStatus: "pendiente" | "pagada" | "cancelada"
  ) => {
    // Si se marca como pagada, agregar fecha de pago actual
    const paymentDate =
      newStatus === "pagada" ? new Date().toISOString() : undefined;

    updateStatusMutation.mutate({
      id: ticketId,
      status: newStatus,
      paymentDate,
    });
  };

  const handleCancelRequest = (ticketId: string) => {
    // Buscar la boleta para mostrar info en el modal
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return;

    setTicketToCancel({
      id: ticket.id,
      number: ticket.ticket_number,
      amount: PricingService.formatCurrency(
        ticket.total_amount,
        ticket.currency
      ),
    });
    setIsCancelDialogOpen(true);
  };

  const handleConfirmCancel = (reason: string) => {
    if (!ticketToCancel || !user?.id) return;

    cancelTicketMutation.mutate(
      {
        id: ticketToCancel.id,
        cancelled_reason: reason,
        cancelled_by: user.id,
      },
      {
        onSuccess: () => {
          setIsCancelDialogOpen(false);
          setTicketToCancel(null);
        },
      }
    );
  };

  // Estados de carga
  if (ticketsLoading || materialsLoading || clientsLoading) {
    return <LoadingState message="Cargando boletas..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sistema de Boletas</h2>
          <p className="text-muted-foreground">
            Gestione boletas de ingreso y egreso de materiales
          </p>
        </div>
        {can("create:tickets") && (
          <TicketForm
            clients={clients}
            materials={materials}
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            onSubmit={handleCreateTicket}
            isSubmitting={createTicketMutation.isPending}
          />
        )}
      </div>

      {/* Resumen de estadísticas */}
      {can("view:tickets:financials") && (
        <TicketSummary
          totalTickets={stats.totalTickets}
          totalIngresos={stats.totalIngresos}
          totalEgresos={stats.totalEgresos}
          totalSalesARS={stats.totalSalesARS}
          totalSalesUSD={stats.totalSalesUSD}
          totalPurchasesARS={stats.totalPurchasesARS}
          totalPurchasesUSD={stats.totalPurchasesUSD}
          pendingCollectionARS={stats.pendingCollectionARS}
          pendingCollectionUSD={stats.pendingCollectionUSD}
          pendingPaymentARS={stats.pendingPaymentARS}
          pendingPaymentUSD={stats.pendingPaymentUSD}
          totalCommissionsARS={stats.totalCommissionsARS}
          totalCommissionsUSD={stats.totalCommissionsUSD}
        />
      )}

      {/* Filtros y Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Boletas Registradas</CardTitle>
          <CardDescription>
            Lista de todas las boletas ({filteredTickets.length} resultados)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filtros */}
          <TicketFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterType={filterType}
            onTypeChange={setFilterType}
            filterStatus={filterStatus}
            onStatusChange={setFilterStatus}
            filterCurrency={filterCurrency}
            onCurrencyChange={setFilterCurrency}
          />

          {/* Lista de tickets */}
          <TicketList
            tickets={filteredTickets}
            canEdit={can("update:tickets")}
            canDelete={can("delete:tickets")}
            canViewFinancials={can("view:tickets:financials")}
            onStatusChange={handleStatusChange}
            onCancelRequest={handleCancelRequest}
            onEditRequest={handleEditRequest}
          />
        </CardContent>
      </Card>

      {/* Modal de edición */}
      {editingTicket && (
        <TicketForm
          clients={clients}
          materials={materials}
          isOpen={isEditDialogOpen}
          onOpenChange={(open) => {
            setIsEditDialogOpen(open);
            if (!open) setEditingTicket(null);
          }}
          onSubmit={handleUpdateTicket}
          isSubmitting={updateTicketMutation.isPending}
          editTicket={editingTicket}
        />
      )}

      {/* Modal de cancelación */}
      {ticketToCancel && (
        <CancelTicketDialog
          isOpen={isCancelDialogOpen}
          onOpenChange={setIsCancelDialogOpen}
          ticketNumber={ticketToCancel.number}
          ticketAmount={ticketToCancel.amount}
          onConfirm={handleConfirmCancel}
          isSubmitting={cancelTicketMutation.isPending}
        />
      )}
    </div>
  );
}
