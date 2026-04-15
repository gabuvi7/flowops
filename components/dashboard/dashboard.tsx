"use client";

import { useFeatureFlags } from "@/components/feature-flags";
import { usePermissions } from "@/hooks/use-permissions";
import {
  useDashboardStats,
  useLowStockMaterials,
} from "@/hooks/queries/use-dashboard-query";
import { LoadingState, ErrorState, EmptyState } from "@/components/shared";
import { StatsCards } from "./stats-cards";
import { RecentTransactions } from "./recent-transactions";
import { LowStockAlerts } from "./low-stock-alerts";
import { DailySummary } from "./daily-summary";
import { ConsultantAlert } from "./consultant-alert";

export function Dashboard() {
  const { flags } = useFeatureFlags();
  const { can, isConsultant, role } = usePermissions();

  // Obtener datos reales desde la base de datos
  const { data: stats, isLoading, error } = useDashboardStats();
  const { data: lowStockMaterials } = useLowStockMaterials();

  // Estados de carga y error
  if (isLoading) {
    return <LoadingState message="Cargando estadísticas..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Error al cargar el panel"
        message="No se pudieron cargar las estadísticas. Por favor, intenta recargar la página."
      />
    );
  }

  if (!stats) {
    return (
      <EmptyState message="No hay información disponible para mostrar en este momento." />
    );
  }

  const hasLowStockAlerts =
    lowStockMaterials && lowStockMaterials.length > 0;

  return (
    <div className="space-y-6">
      {/* Alerta para consultores */}
      {isConsultant && <ConsultantAlert role={role || ""} />}

      {/* Tarjetas de estadísticas */}
      <StatsCards
        stats={stats}
        hasLowStock={hasLowStockAlerts || false}
      />

      {/* Alertas de stock bajo - full width, solo si hay alertas */}
      {flags.dashboardAlerts && hasLowStockAlerts && (
        <LowStockAlerts materials={lowStockMaterials} />
      )}

      {/* Transacciones recientes + Resumen del día */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Transacciones recientes - 7 columnas */}
        {can("view:tickets") && stats.recentTransactions && (
          <div className="lg:col-span-7">
            <RecentTransactions transactions={stats.recentTransactions} />
          </div>
        )}

        {/* Resumen del día - 5 columnas */}
        {can("view:dashboard:financials") && (
          <div className="lg:col-span-5">
            <DailySummary stats={stats} />
          </div>
        )}
      </div>
    </div>
  );
}
