"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import { PricingService } from "@/lib/services";

interface MaterialSummaryProps {
  totalMaterials: number;
  lowStockCount: number;
  totalValueARS: number;
  totalValueUSD: number;
  canViewPrices: boolean;
}

export function MaterialSummary({
  totalMaterials,
  lowStockCount,
  totalValueARS,
  totalValueUSD,
  canViewPrices,
}: MaterialSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-hidden">
      {/* Total Materiales */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Materiales
          </CardTitle>
          <Package className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{totalMaterials}</div>
          <p className="text-xs text-muted-foreground">Materiales activos</p>
        </CardContent>
      </Card>

      {/* Stock Bajo */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
          <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-destructive truncate">
            {lowStockCount}
          </div>
          <p className="text-xs text-muted-foreground">Requieren reposición</p>
        </CardContent>
      </Card>

      {/* Valor Inventario ARS */}
      {canViewPrices && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Valor Inventario (ARS)
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500 shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold truncate">
              {PricingService.formatCurrency(totalValueARS, "ARS")}
            </div>
            <p className="text-xs text-muted-foreground">
              Valor total en pesos
            </p>
          </CardContent>
        </Card>
      )}

      {/* Valor Inventario USD */}
      {canViewPrices && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Valor Inventario (USD)
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-blue-500 shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold truncate">
              {PricingService.formatCurrency(totalValueUSD, "USD")}
            </div>
            <p className="text-xs text-muted-foreground">
              Valor total en dólares
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
