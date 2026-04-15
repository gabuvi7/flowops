"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  Banknote,
} from "lucide-react";
import { PricingService } from "@/lib/services";

interface CashSummaryProps {
  balanceARS: number;
  balanceUSD: number;
  totalIngresosARS: number;
  totalIngresosUSD: number;
  totalEgresosARS: number;
  totalEgresosUSD: number;
}

export function CashSummary({
  balanceARS,
  balanceUSD,
  totalIngresosARS,
  totalIngresosUSD,
  totalEgresosARS,
  totalEgresosUSD,
}: CashSummaryProps) {
  const formattedBalanceARS = PricingService.formatCurrency(balanceARS, "ARS");
  const formattedBalanceUSD = PricingService.formatCurrency(balanceUSD, "USD");
  const formattedIngresosARS = PricingService.formatCurrency(totalIngresosARS, "ARS");
  const formattedIngresosUSD = PricingService.formatCurrency(totalIngresosUSD, "USD");
  const formattedEgresosARS = PricingService.formatCurrency(totalEgresosARS, "ARS");
  const formattedEgresosUSD = PricingService.formatCurrency(totalEgresosUSD, "USD");

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 overflow-hidden">
      {/* Balance ARS */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Balance ARS</CardTitle>
          <div className="h-8 w-8 shrink-0 rounded-full bg-blue-100 flex items-center justify-center">
            <Banknote className="h-4 w-4 text-blue-600" />
          </div>
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-blue-600 truncate" title={formattedBalanceARS}>
            {formattedBalanceARS}
          </div>
          <p className="text-xs text-muted-foreground">Caja en pesos</p>
        </CardContent>
      </Card>

      {/* Balance USD */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Balance USD</CardTitle>
          <div className="h-8 w-8 shrink-0 rounded-full bg-green-100 flex items-center justify-center">
            <DollarSign className="h-4 w-4 text-green-600" />
          </div>
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-green-600 truncate" title={formattedBalanceUSD}>
            {formattedBalanceUSD}
          </div>
          <p className="text-xs text-muted-foreground">Caja en dólares</p>
        </CardContent>
      </Card>

      {/* Total Ingresos */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Ingresos</CardTitle>
          <div className="h-8 w-8 shrink-0 rounded-full bg-green-100 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-green-700" />
          </div>
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate" title={formattedIngresosARS}>
            {formattedIngresosARS}
          </div>
          {totalIngresosUSD > 0 && (
            <p className="text-xs text-muted-foreground truncate" title={formattedIngresosUSD}>
              {formattedIngresosUSD}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Total Egresos */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Egresos</CardTitle>
          <div className="h-8 w-8 shrink-0 rounded-full bg-red-100 flex items-center justify-center">
            <TrendingDown className="h-4 w-4 text-red-500" />
          </div>
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate" title={formattedEgresosARS}>
            {formattedEgresosARS}
          </div>
          {totalEgresosUSD > 0 && (
            <p className="text-xs text-muted-foreground truncate" title={formattedEgresosUSD}>
              {formattedEgresosUSD}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
