"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingState } from "@/components/shared";
import { usePermissions } from "@/hooks/use-permissions";
import {
  useClientAccountMovementsQuery,
  useClientAccountSummaryQuery,
  useRegisterPaymentMutation,
} from "@/hooks/queries/use-client-account-query";

// Componentes modulares
import { ClientAccountSummary } from "./client-account-summary";
import { ClientAccountFilters } from "./client-account-filters";
import { ClientAccountList } from "./client-account-list";
import { ClientPaymentForm } from "./client-payment-form";
import { PendingTicketsSection } from "./pending-tickets-section";

interface ClientAccountManagementProps {
  clientId: string;
}

export function ClientAccountManagement({
  clientId,
}: ClientAccountManagementProps) {
  // Permisos
  const { can } = usePermissions();
  const canViewAccount = can("view:clients:account");
  const canManagePayments = can("manage:clients:payments");

  // Estado local
  const [currency, setCurrency] = useState<"ARS" | "USD" | "ALL">("ALL");

  // Queries
  const { data: summary, isLoading: isLoadingSummary } =
    useClientAccountSummaryQuery(clientId);

  const { data: movements = [], isLoading: isLoadingMovements } =
    useClientAccountMovementsQuery(clientId, currency);

  // Mutation
  const registerPaymentMutation = useRegisterPaymentMutation();

  // Handlers
  const handleRegisterPayment = async (formData: FormData) => {
    const clientId = formData.get("client_id") as string;
    const currency = formData.get("currency") as "ARS" | "USD";
    const amount = parseFloat(formData.get("amount") as string);
    const description = formData.get("description") as string;
    const notes = formData.get("notes") as string;

    await registerPaymentMutation.mutateAsync({
      client_id: clientId,
      currency,
      amount,
      description,
      notes: notes || null,
    });
  };

  // Loading state
  if (isLoadingSummary || isLoadingMovements) {
    return <LoadingState message="Cargando cuenta corriente..." />;
  }

  // No tiene permisos para ver cuenta corriente
  if (!canViewAccount) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No tienes permisos para ver la cuenta corriente
        </p>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Cliente no encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumen de cuenta */}
      <ClientAccountSummary
        clientName={summary.clientName}
        balanceARS={summary.balanceARS}
        balanceUSD={summary.balanceUSD}
      />

      {/* Boletas Pendientes */}
      <PendingTicketsSection clientId={clientId} />

      {/* Pago Manual (para adelantos/abonos) */}
      {canManagePayments && (
        <Card>
          <CardHeader>
            <CardTitle>Registrar Pago Sin Boleta</CardTitle>
            <p className="text-sm text-muted-foreground">
              Para adelantos, abonos a cuenta o pagos que no corresponden a una
              boleta específica
            </p>
          </CardHeader>
          <CardContent>
            <ClientPaymentForm
              clientId={clientId}
              onSubmit={handleRegisterPayment}
              isSubmitting={registerPaymentMutation.isPending}
            />
          </CardContent>
        </Card>
      )}

      {/* Movimientos */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Historial de Movimientos</CardTitle>
            <ClientAccountFilters
              currency={currency}
              onCurrencyChange={setCurrency}
            />
          </div>
        </CardHeader>
        <CardContent>
          <ClientAccountList movements={movements} />
        </CardContent>
      </Card>
    </div>
  );
}
