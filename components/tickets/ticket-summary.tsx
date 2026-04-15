"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, TrendingUp, TrendingDown, DollarSign, Clock, AlertCircle, Star } from "lucide-react";
import { PricingService } from "@/lib/services";

interface TicketSummaryProps {
  totalTickets: number;
  totalIngresos: number;
  totalEgresos: number;
  totalSalesARS: number;
  totalSalesUSD: number;
  totalPurchasesARS: number;
  totalPurchasesUSD: number;
  pendingCollectionARS: number;
  pendingCollectionUSD: number;
  pendingPaymentARS: number;
  pendingPaymentUSD: number;
  totalCommissionsARS?: number;
  totalCommissionsUSD?: number;
}

export function TicketSummary({
  totalTickets,
  totalIngresos,
  totalEgresos,
  totalSalesARS,
  totalSalesUSD,
  totalPurchasesARS,
  totalPurchasesUSD,
  pendingCollectionARS,
  pendingCollectionUSD,
  pendingPaymentARS,
  pendingPaymentUSD,
  totalCommissionsARS = 0,
  totalCommissionsUSD = 0,
}: TicketSummaryProps) {
  const hasCommissions = totalCommissionsARS > 0 || totalCommissionsUSD > 0;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-hidden">
      {/* Total de Boletas */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Boletas</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{totalTickets}</div>
          <p className="text-xs text-muted-foreground">
            {totalIngresos} ingresos, {totalEgresos} egresos
          </p>
        </CardContent>
      </Card>

      {/* Total Ventas PAGADAS */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Ventas</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-500 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">
            {PricingService.formatCurrency(totalSalesARS, "ARS")}
          </div>
          {totalSalesUSD > 0 && (
            <div className="text-lg xl:text-2xl font-bold mt-1 truncate">
              {PricingService.formatCurrency(totalSalesUSD, "USD")}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Pagadas</p>
        </CardContent>
      </Card>

      {/* Total Compras PAGADAS */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Compras</CardTitle>
          <TrendingDown className="h-4 w-4 text-blue-500 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">
            {PricingService.formatCurrency(totalPurchasesARS, "ARS")}
          </div>
          {totalPurchasesUSD > 0 && (
            <div className="text-lg xl:text-2xl font-bold mt-1 truncate">
              {PricingService.formatCurrency(totalPurchasesUSD, "USD")}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Pagadas</p>
        </CardContent>
      </Card>

      {/* Balance Neto (solo pagadas) */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Balance Neto</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">
            {PricingService.formatCurrency(
              totalSalesARS - totalPurchasesARS,
              "ARS"
            )}
          </div>
          {(totalSalesUSD > 0 || totalPurchasesUSD > 0) && (
            <div className="text-lg xl:text-2xl font-bold mt-1 truncate">
              {PricingService.formatCurrency(
                totalSalesUSD - totalPurchasesUSD,
                "USD"
              )}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Dinero real circulado</p>
        </CardContent>
      </Card>

      {/* Pendiente de Cobro (ventas pendientes) */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pendiente de Cobro</CardTitle>
          <Clock className="h-4 w-4 text-amber-500 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-amber-600 truncate">
            {PricingService.formatCurrency(pendingCollectionARS, "ARS")}
          </div>
          {pendingCollectionUSD > 0 && (
            <div className="text-lg xl:text-2xl font-bold text-amber-600 mt-1 truncate">
              {PricingService.formatCurrency(pendingCollectionUSD, "USD")}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Ventas por cobrar</p>
        </CardContent>
      </Card>

      {/* Pendiente de Pago (compras pendientes) */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pendiente de Pago</CardTitle>
          <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-red-600 truncate">
            {PricingService.formatCurrency(pendingPaymentARS, "ARS")}
          </div>
          {pendingPaymentUSD > 0 && (
            <div className="text-lg xl:text-2xl font-bold text-red-600 mt-1 truncate">
              {PricingService.formatCurrency(pendingPaymentUSD, "USD")}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">Compras por pagar</p>
        </CardContent>
      </Card>

      {/* Comisiones Generadas */}
      {hasCommissions && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comisiones</CardTitle>
            <Star className="h-4 w-4 text-yellow-500 shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold text-yellow-600 truncate">
              {PricingService.formatCurrency(totalCommissionsARS, "ARS")}
            </div>
            {totalCommissionsUSD > 0 && (
              <div className="text-lg xl:text-2xl font-bold text-yellow-600 mt-1 truncate">
                {PricingService.formatCurrency(totalCommissionsUSD, "USD")}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Total pagado en comisiones</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
