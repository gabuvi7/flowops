"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Star, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { PricingService } from "@/lib/services";

interface ClientSummaryProps {
  totalClients: number;
  totalParticulares: number;
  totalEmpresas: number;
  specialClients: number;
  totalDebtARS: number;
  totalDebtUSD: number;
  canViewFinancials: boolean;
}

export function ClientSummary({
  totalClients,
  totalParticulares,
  totalEmpresas,
  specialClients,
  totalDebtARS,
  totalDebtUSD,
  canViewFinancials,
}: ClientSummaryProps) {
  // Determinar si hay deuda (positivo) o crédito (negativo)
  const arsIsCredit = totalDebtARS < 0;
  const usdIsCredit = totalDebtUSD < 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 overflow-hidden">
      {/* Total Clientes */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Clientes</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{totalClients}</div>
          <p className="text-xs text-muted-foreground">
            {totalEmpresas} empresas, {totalParticulares} particulares
          </p>
        </CardContent>
      </Card>

      {/* Clientes Especiales */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Clientes Especiales
          </CardTitle>
          <Star className="h-4 w-4 text-yellow-500 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{specialClients}</div>
          <p className="text-xs text-muted-foreground">Con comisión especial</p>
        </CardContent>
      </Card>

      {/* Saldo Total ARS */}
      {canViewFinancials && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saldo Clientes ARS
            </CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div
              className={`text-lg xl:text-2xl font-bold truncate ${
                totalDebtARS > 0
                  ? "text-red-600"
                  : totalDebtARS < 0
                  ? "text-emerald-600"
                  : ""
              }`}
            >
              {PricingService.formatCurrency(totalDebtARS, "ARS")}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              {totalDebtARS === 0 ? (
                "Sin saldo"
              ) : arsIsCredit ? (
                <>
                  <TrendingDown className="w-3 h-3 text-emerald-500 shrink-0" />
                  Crédito a favor de clientes
                </>
              ) : (
                <>
                  <TrendingUp className="w-3 h-3 text-red-500 shrink-0" />
                  Deuda de clientes
                </>
              )}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Saldo Total USD */}
      {canViewFinancials && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saldo Clientes USD
            </CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div
              className={`text-lg xl:text-2xl font-bold truncate ${
                totalDebtUSD > 0
                  ? "text-red-600"
                  : totalDebtUSD < 0
                  ? "text-emerald-600"
                  : ""
              }`}
            >
              {PricingService.formatCurrency(totalDebtUSD, "USD")}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              {totalDebtUSD === 0 ? (
                "Sin saldo"
              ) : usdIsCredit ? (
                <>
                  <TrendingDown className="w-3 h-3 text-emerald-500 shrink-0" />
                  Crédito a favor de clientes
                </>
              ) : (
                <>
                  <TrendingUp className="w-3 h-3 text-red-500 shrink-0" />
                  Deuda de clientes
                </>
              )}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
