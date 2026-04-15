"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Users, Package, DollarSign } from "lucide-react";
import { PricingService } from "@/lib/services";

interface ReportStatsProps {
  totalTransactions: number;
  activeClients: number;
  materialsInStock: number;
  lowStockItems: number;
  pendingPaymentsARS: number;
  pendingPaymentsUSD: number;
}

export function ReportStats({
  totalTransactions,
  activeClients,
  materialsInStock,
  lowStockItems,
  pendingPaymentsARS,
  pendingPaymentsUSD,
}: ReportStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-hidden">
      {/* Transacciones */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Transacciones</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{totalTransactions}</div>
          <p className="text-xs text-muted-foreground">En el período</p>
        </CardContent>
      </Card>

      {/* Clientes Activos */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Clientes Activos
          </CardTitle>
          <Users className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{activeClients}</div>
          <p className="text-xs text-muted-foreground">Total registrados</p>
        </CardContent>
      </Card>

      {/* Materiales */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Materiales</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{materialsInStock}</div>
          <p className="text-xs text-orange-600">
            {lowStockItems} con stock bajo
          </p>
        </CardContent>
      </Card>

      {/* Pendientes */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">
            {PricingService.formatCurrency(pendingPaymentsARS, "ARS")}
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {PricingService.formatCurrency(pendingPaymentsUSD, "USD")} USD
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
