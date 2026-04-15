"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { PricingService } from "@/lib/services";
import { Badge } from "@/components/ui/badge";

interface ClientAccountSummaryProps {
  clientName: string;
  balanceARS: number;
  balanceUSD: number;
}

export function ClientAccountSummary({
  clientName,
  balanceARS,
  balanceUSD,
}: ClientAccountSummaryProps) {
  const hasDebtARS = balanceARS > 0;
  const hasDebtUSD = balanceUSD > 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">{clientName}</h2>
        <p className="text-sm text-muted-foreground">
          Cuenta Corriente - Resumen de Saldos
        </p>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-hidden">
        {/* Balance ARS */}
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saldo en Pesos
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold truncate">
              {PricingService.formatCurrency(Math.abs(balanceARS), "ARS")}
            </div>
            <div className="flex items-center gap-2 mt-2">
              {hasDebtARS ? (
                <>
                  <TrendingUp className="h-4 w-4 text-red-500 shrink-0" />
                  <Badge variant="destructive" className="text-xs">
                    Cliente Debe
                  </Badge>
                </>
              ) : balanceARS < 0 ? (
                <>
                  <TrendingDown className="h-4 w-4 text-green-500 shrink-0" />
                  <Badge
                    variant="default"
                    className="text-xs bg-green-600 hover:bg-green-700"
                  >
                    A Favor del Cliente
                  </Badge>
                </>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  Sin Deuda
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Balance USD */}
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Saldo en Dólares
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold truncate">
              {PricingService.formatCurrency(Math.abs(balanceUSD), "USD")}
            </div>
            <div className="flex items-center gap-2 mt-2">
              {hasDebtUSD ? (
                <>
                  <TrendingUp className="h-4 w-4 text-red-500 shrink-0" />
                  <Badge variant="destructive" className="text-xs">
                    Cliente Debe
                  </Badge>
                </>
              ) : balanceUSD < 0 ? (
                <>
                  <TrendingDown className="h-4 w-4 text-green-500 shrink-0" />
                  <Badge
                    variant="default"
                    className="text-xs bg-green-600 hover:bg-green-700"
                  >
                    A Favor del Cliente
                  </Badge>
                </>
              ) : (
                <Badge variant="secondary" className="text-xs">
                  Sin Deuda
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
