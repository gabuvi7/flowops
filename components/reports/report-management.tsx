"use client";

import { useState, useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield } from "lucide-react";

// React Query hooks
import { useTicketsQuery } from "@/hooks/queries/use-tickets-query";
import { useMaterialsQuery } from "@/hooks/queries/use-materials-query";
import { useClientsQuery } from "@/hooks/queries/use-clients-query";
import { useCashMovementsQuery } from "@/hooks/queries/use-cash-movements-query";

// Servicios y permisos
import { ReportService } from "@/lib/services";
import { usePermissions } from "@/hooks/use-permissions";

// Shared components
import { LoadingState, ErrorState } from "@/components/shared";

// Report components
import { ReportFilters } from "./report-filters";
import { ReportStats } from "./report-stats";
import { ReportMovements } from "./report-movements";
import { ReportCategories } from "./report-categories";
import { ReportMaterials } from "./report-materials";
import { ReportClients } from "./report-clients";

export function ReportManagement() {
  // Permisos
  const { can, isConsultant } = usePermissions();

  // Estado de filtros
  const [dateFrom, setDateFrom] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [dateTo, setDateTo] = useState(new Date().toISOString().split("T")[0]);
  const [selectedCurrency, setSelectedCurrency] = useState<"ARS" | "USD">("ARS");
  const [activeTab, setActiveTab] = useState("movements");

  // React Query hooks
  const {
    data: tickets = [],
    isLoading: ticketsLoading,
    isError: ticketsError,
    error: ticketsErrorMsg,
  } = useTicketsQuery();

  const {
    data: materials = [],
    isLoading: materialsLoading,
    isError: materialsError,
  } = useMaterialsQuery();

  const {
    data: clients = [],
    isLoading: clientsLoading,
    isError: clientsError,
  } = useClientsQuery();

  const {
    data: cashMovementsResult,
    isLoading: cashLoading,
    isError: cashError,
  } = useCashMovementsQuery();

  const cashMovements = cashMovementsResult?.movements || [];

  // Filtrar por rango de fechas
  const filteredTickets = useMemo(() => {
    return ReportService.filterTicketsByDateRange(tickets, dateFrom, dateTo);
  }, [tickets, dateFrom, dateTo]);

  const filteredCashMovements = useMemo(() => {
    return ReportService.filterCashMovementsByDateRange(
      cashMovements,
      dateFrom,
      dateTo
    );
  }, [cashMovements, dateFrom, dateTo]);

  // Estadísticas generales
  const summaryStats = useMemo(() => {
    return ReportService.calculateSummaryStats(
      filteredTickets,
      materials,
      clients
    );
  }, [filteredTickets, materials, clients]);

  // Datos para gráfico de movimientos diarios
  const dailyMovementData = useMemo(() => {
    return ReportService.getDailyMovementData(filteredCashMovements, selectedCurrency);
  }, [filteredCashMovements, selectedCurrency]);

  // Datos para gráfico de categorías
  const categoryDistribution = useMemo(() => {
    return ReportService.getCategoryDistribution(filteredCashMovements, selectedCurrency);
  }, [filteredCashMovements, selectedCurrency]);

  // Materiales se pasan directo (el componente maneja el filtrado)
  const activeMaterials = useMemo(() => {
    return materials;
  }, [materials]);

  // Clientes se pasan directo (el componente maneja el filtrado)
  const activeClients = useMemo(() => clients, [clients]);

  // La exportación ahora se maneja en cada componente individual

  // Verificar permisos
  if (!can("view:reports")) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <Shield className="h-4 w-4" />
          <AlertTitle>Acceso Denegado</AlertTitle>
          <AlertDescription>
            No tienes permiso para ver los reportes del sistema.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Loading state
  const isLoading =
    ticketsLoading || materialsLoading || clientsLoading || cashLoading;

  if (isLoading) {
    return <LoadingState message="Cargando datos de reportes..." />;
  }

  // Error state
  const isError = ticketsError || materialsError || clientsError || cashError;

  if (isError) {
    return (
      <ErrorState
        message={
          ticketsErrorMsg instanceof Error
            ? ticketsErrorMsg.message
            : "Error al cargar datos de reportes. Por favor, intente nuevamente."
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sistema de Reportes</h2>
          <p className="text-muted-foreground">
            {isConsultant
              ? "Vista limitada de reportes básicos del sistema"
              : "Análisis completo de la actividad comercial y financiera"}
          </p>
        </div>
      </div>

      {/* Alerta para consultores */}
      {isConsultant && (
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertTitle>Vista Limitada</AlertTitle>
          <AlertDescription>
            Como Consultor, estás viendo una versión limitada de los reportes
            sin información financiera sensible (montos, totales, ingresos,
            gastos).
          </AlertDescription>
        </Alert>
      )}

      {/* Estadísticas resumen */}
      {can("view:reports:financials") && (
        <ReportStats
          totalTransactions={summaryStats.totalTransactions}
          activeClients={summaryStats.activeClients}
          materialsInStock={summaryStats.materialsInStock}
          lowStockItems={summaryStats.lowStockItems}
          pendingPaymentsARS={summaryStats.pendingPaymentsARS}
          pendingPaymentsUSD={summaryStats.pendingPaymentsUSD}
        />
      )}

      {/* Tabs con diferentes reportes */}
      <Tabs defaultValue="movements" className="space-y-4" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="movements">Movimientos</TabsTrigger>
          <TabsTrigger value="materials">Materiales</TabsTrigger>
          <TabsTrigger value="clients">Clientes</TabsTrigger>
          <TabsTrigger value="categories">Categorías</TabsTrigger>
        </TabsList>

        {/* Filtros (ocultos en pestaña Clientes) */}
        {activeTab !== "clients" && (
          <ReportFilters
            dateFrom={dateFrom}
            onDateFromChange={setDateFrom}
            dateTo={dateTo}
            onDateToChange={setDateTo}
            currency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
          />
        )}

        {/* Movimientos Tab */}
        {can("view:reports:financials") && (
          <TabsContent value="movements">
            <ReportMovements
              data={dailyMovementData}
              currency={selectedCurrency}
            />
          </TabsContent>
        )}

        {/* Materiales Tab */}
        <TabsContent value="materials">
          <ReportMaterials
            materials={activeMaterials}
            currency={selectedCurrency}
          />
        </TabsContent>

        {/* Clientes Tab */}
        <TabsContent value="clients">
          <ReportClients
            clients={activeClients}
            tickets={filteredTickets}
          />
        </TabsContent>

        {/* Categorías Tab */}
        {can("view:reports:financials") && (
          <TabsContent value="categories">
            <ReportCategories data={categoryDistribution} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
