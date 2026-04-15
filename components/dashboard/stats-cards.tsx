"use client";

import {
  DollarSign,
  Package,
  Users,
  TrendingDown,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PricingService } from "@/lib/services";
import { usePermissions } from "@/hooks/use-permissions";
import Link from "next/link";

interface DashboardStats {
  cajaPesos: number;
  cajaDolares: number;
  materialesStock: number;
  materialesStockBajo: number;
  clientesActivos: number;
}

interface StatsCardsProps {
  stats: DashboardStats;
  hasLowStock: boolean;
}

export function StatsCards({ stats, hasLowStock }: StatsCardsProps) {
  const { can } = usePermissions();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-hidden">
      {/* Caja Pesos */}
      {can("view:dashboard:financials") && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Caja Pesos</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div
              className={`text-lg xl:text-2xl font-bold truncate ${
                stats.cajaPesos > 0
                  ? "text-emerald-600"
                  : stats.cajaPesos < 0
                  ? "text-red-600"
                  : ""
              }`}
              title={PricingService.formatCurrency(stats.cajaPesos, "ARS")}
            >
              {PricingService.formatCurrency(stats.cajaPesos, "ARS")}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              {stats.cajaPesos >= 0 ? (
                <>
                  <TrendingUp className="w-3 h-3 text-emerald-500 shrink-0" />
                  Balance positivo
                </>
              ) : (
                <>
                  <TrendingDown className="w-3 h-3 text-red-500 shrink-0" />
                  Balance negativo
                </>
              )}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Caja Dólares */}
      {can("view:dashboard:financials") && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Caja Dólares</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div
              className={`text-lg xl:text-2xl font-bold truncate ${
                stats.cajaDolares > 0
                  ? "text-emerald-600"
                  : stats.cajaDolares < 0
                  ? "text-red-600"
                  : ""
              }`}
              title={PricingService.formatCurrency(stats.cajaDolares, "USD")}
            >
              {PricingService.formatCurrency(stats.cajaDolares, "USD")}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              {stats.cajaDolares >= 0 ? (
                <>
                  <TrendingUp className="w-3 h-3 text-emerald-500 shrink-0" />
                  Balance positivo
                </>
              ) : (
                <>
                  <TrendingDown className="w-3 h-3 text-red-500 shrink-0" />
                  Balance negativo
                </>
              )}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Materiales en Stock */}
      <Link href="/materials" className="block min-w-0">
        <Card className="min-w-0 overflow-hidden hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Materiales en Stock
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold truncate">{stats.materialesStock}</div>
            <p className="text-xs flex items-center gap-1 mt-0.5">
              {hasLowStock ? (
                <>
                  <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                  <span className="text-amber-600 font-medium truncate">
                    {stats.materialesStockBajo} con stock bajo
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span className="text-emerald-600 font-medium truncate">
                    Stock adecuado
                  </span>
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </Link>

      {/* Clientes Activos */}
      <Link href="/clients" className="block min-w-0">
        <Card className="min-w-0 overflow-hidden hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Clientes Activos
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="min-w-0 overflow-hidden">
            <div className="text-lg xl:text-2xl font-bold truncate">{stats.clientesActivos}</div>
            <p className="text-xs text-muted-foreground">Clientes registrados</p>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
