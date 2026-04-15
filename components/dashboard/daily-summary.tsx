"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  Scale,
} from "lucide-react";
import { PricingService } from "@/lib/services";
import Link from "next/link";

interface DailySummaryStats {
  boletasHoy: number;
  ventasHoyARS: number;
  ventasHoyUSD: number;
  comprasHoyARS: number;
  comprasHoyUSD: number;
}

interface DailySummaryProps {
  stats: DailySummaryStats;
}

export function DailySummary({ stats }: DailySummaryProps) {
  const netARS = stats.ventasHoyARS - stats.comprasHoyARS;
  const netUSD = stats.ventasHoyUSD - stats.comprasHoyUSD;
  const hasUSD = stats.ventasHoyUSD > 0 || stats.comprasHoyUSD > 0;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Resumen del Día</CardTitle>
        <CardDescription>
          {new Date().toLocaleDateString("es-AR", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </CardDescription>
      </CardHeader>
      <CardContent className="min-w-0 overflow-hidden">
        <div className="space-y-4">
          {/* Boletas Procesadas */}
          <Link href="/tickets" className="block">
            <div className="flex items-center gap-3 p-3 rounded-xl border bg-muted/30 hover:bg-muted/50 hover:border-primary/50 transition-all cursor-pointer min-w-0">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold leading-none truncate">
                  {stats.boletasHoy}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Boletas procesadas
                </p>
              </div>
            </div>
          </Link>

          {/* Total Ventas */}
          <div className="flex items-center gap-3 p-3 rounded-xl border bg-emerald-50/50 dark:bg-emerald-950/20 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center shrink-0">
              <ArrowUpRight className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-emerald-700 dark:text-emerald-400 leading-none truncate">
                {PricingService.formatCurrency(stats.ventasHoyARS, "ARS")}
              </p>
              {stats.ventasHoyUSD > 0 && (
                <p className="text-sm font-semibold text-emerald-600/70 dark:text-emerald-500 mt-0.5 truncate">
                  {PricingService.formatCurrency(stats.ventasHoyUSD, "USD")}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                Total ventas
              </p>
            </div>
          </div>

          {/* Total Compras */}
          <div className="flex items-center gap-3 p-3 rounded-xl border bg-blue-50/50 dark:bg-blue-950/20 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center shrink-0">
              <ArrowDownLeft className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-blue-700 dark:text-blue-400 leading-none truncate">
                {PricingService.formatCurrency(stats.comprasHoyARS, "ARS")}
              </p>
              {stats.comprasHoyUSD > 0 && (
                <p className="text-sm font-semibold text-blue-600/70 dark:text-blue-500 mt-0.5 truncate">
                  {PricingService.formatCurrency(stats.comprasHoyUSD, "USD")}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                Total compras
              </p>
            </div>
          </div>

          {/* Balance Neto */}
          <div
            className={`flex items-center gap-3 p-3 rounded-xl border min-w-0 ${
              netARS >= 0
                ? "bg-emerald-50/30 dark:bg-emerald-950/10"
                : "bg-red-50/30 dark:bg-red-950/10"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                netARS >= 0
                  ? "bg-emerald-100 dark:bg-emerald-900"
                  : "bg-red-100 dark:bg-red-900"
              }`}
            >
              <Scale
                className={`h-5 w-5 ${
                  netARS >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              />
            </div>
            <div className="min-w-0">
              <p
                className={`text-xl font-bold leading-none truncate ${
                  netARS >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-700 dark:text-red-400"
                }`}
              >
                {netARS >= 0 ? "+" : ""}
                {PricingService.formatCurrency(netARS, "ARS")}
              </p>
              {hasUSD && (
                <p
                  className={`text-sm font-semibold mt-0.5 truncate ${
                    netUSD >= 0
                      ? "text-emerald-600/70 dark:text-emerald-500"
                      : "text-red-600/70 dark:text-red-500"
                  }`}
                >
                  {netUSD >= 0 ? "+" : ""}
                  {PricingService.formatCurrency(netUSD, "USD")}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                Balance neto
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
