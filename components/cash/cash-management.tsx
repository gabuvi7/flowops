"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, ShieldX, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import {
  useCashMovementsQuery,
  useCreateCashMovementMutation,
} from "@/hooks/queries/use-cash-movements-query";

import { CashService } from "@/lib/services";
import { usePermissions } from "@/hooks/use-permissions";
import { LoadingState, ErrorState } from "@/components/shared";
import { CashFilters } from "./cash-filters";
import { CashSummary } from "./cash-summary";
import { CashList } from "./cash-list";
import { CashForm } from "./cash-form";

export function CashManagement() {
  // Permisos - Consultores no pueden acceder a Cash
  const { can, role } = usePermissions();

  // React Query hooks
  const { data: cashData, isLoading, error } = useCashMovementsQuery(1000); // Últimos 1000 movimientos
  const createMovementMutation = useCreateCashMovementMutation();

  // Extraer datos
  const cashMovements = cashData?.movements || [];
  const hasMoreMovements = cashData?.hasMore || false;
  const totalMovements = cashData?.totalCount || 0;

  // Estado local
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<"ARS" | "USD">(
    "ARS"
  );
  const [filterType, setFilterType] = useState<"all" | "ingreso" | "egreso">(
    "all"
  );
  const [filterCurrency, setFilterCurrency] = useState<"all" | "ARS" | "USD">(
    "all"
  );

  // Crear nuevo movimiento
  const handleAddMovement = async (formData: FormData) => {
    await createMovementMutation.mutateAsync({
      movement_type: formData.get("type") as "ingreso" | "egreso",
      category: formData.get("category") as string,
      currency: formData.get("currency") as "ARS" | "USD",
      amount: parseFloat(formData.get("amount") as string),
      description: formData.get("description") as string,
    });
    setIsDialogOpen(false);
  };

  // Filtros de movimientos
  const filteredMovements = useMemo(() => {
    let filtered = [...cashMovements];

    if (filterType !== "all") {
      filtered = filtered.filter((m) => m.movement_type === filterType);
    }

    if (filterCurrency !== "all") {
      filtered = filtered.filter((m) => m.currency === filterCurrency);
    }

    return filtered.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [cashMovements, filterType, filterCurrency]);

  // Calcular estadísticas para las tarjetas de resumen
  const summaryStats = useMemo(() => {
    const totalIngresosARS = cashMovements
      .filter((m) => m.movement_type === "ingreso" && m.currency === "ARS")
      .reduce((sum, m) => sum + m.amount, 0);

    const totalIngresosUSD = cashMovements
      .filter((m) => m.movement_type === "ingreso" && m.currency === "USD")
      .reduce((sum, m) => sum + m.amount, 0);

    const totalEgresosARS = cashMovements
      .filter((m) => m.movement_type === "egreso" && m.currency === "ARS")
      .reduce((sum, m) => sum + m.amount, 0);

    const totalEgresosUSD = cashMovements
      .filter((m) => m.movement_type === "egreso" && m.currency === "USD")
      .reduce((sum, m) => sum + m.amount, 0);

    return {
      balanceARS: CashService.calculateCurrencyBalance(cashMovements, "ARS"),
      balanceUSD: CashService.calculateCurrencyBalance(cashMovements, "USD"),
      totalIngresosARS,
      totalIngresosUSD,
      totalEgresosARS,
      totalEgresosUSD,
    };
  }, [cashMovements]);

  // Consultores no pueden acceder a Cash
  if (!can("view:cash")) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <ShieldX className="h-4 w-4" />
          <AlertTitle>Acceso Denegado</AlertTitle>
          <AlertDescription>
            No tienes permisos para acceder a la información de caja. Este
            módulo está restringido a Administradores y Operadores.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Estados de carga y error
  if (isLoading) {
    return <LoadingState message="Cargando movimientos de caja..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Error al cargar movimientos"
        message="No se pudieron cargar los movimientos de caja. Por favor, intente nuevamente."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con botón crear */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Control de Caja</h2>
          <p className="text-muted-foreground">
            Gestione los movimientos de efectivo
          </p>
        </div>
        {can("create:cash") && (
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Movimiento
          </Button>
        )}
      </div>

      {/* Formulario de creación */}
      <CashForm
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleAddMovement}
        isPending={createMovementMutation.isPending}
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
      />

      {/* Tarjetas de resumen */}
      <CashSummary {...summaryStats} />

      {/* Filtros */}
      <CashFilters
        filterType={filterType}
        onTypeChange={(value) => setFilterType(value)}
        filterCurrency={filterCurrency}
        onCurrencyChange={(value) => setFilterCurrency(value)}
      />

      {/* Aviso si hay más movimientos */}
      {hasMoreMovements && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Movimientos Limitados</AlertTitle>
          <AlertDescription>
            Mostrando los últimos {cashMovements.length} de {totalMovements}{" "}
            movimientos. Los movimientos más antiguos no se muestran para
            optimizar el rendimiento.
          </AlertDescription>
        </Alert>
      )}

      {/* Lista de movimientos */}
      <CashList movements={filteredMovements} />
    </div>
  );
}
