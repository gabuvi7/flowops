"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertOctagon, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Material {
  id: string;
  name: string;
  stock: number;
  minStock: number;
  category: string;
  unit: string;
}

interface LowStockAlertsProps {
  materials: Material[];
}

function getStockSeverity(stock: number, minStock: number) {
  if (minStock <= 0) return "low";
  const percentage = (stock / minStock) * 100;
  if (percentage <= 25) return "critical";
  return "low";
}

function getStockPercentage(stock: number, minStock: number) {
  if (minStock <= 0) return 0;
  return Math.min((stock / minStock) * 100, 100);
}

export function LowStockAlerts({ materials }: LowStockAlertsProps) {
  // Don't render anything if no alerts
  if (!materials || materials.length === 0) {
    return null;
  }

  const criticalCount = materials.filter(
    (m) => getStockSeverity(m.stock, m.minStock) === "critical"
  ).length;

  return (
    <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">
              Alertas de Stock
            </h3>
            <p className="text-xs text-muted-foreground">
              {materials.length} material{materials.length > 1 ? "es" : ""} con
              stock bajo
              {criticalCount > 0 && (
                <span className="text-red-600 dark:text-red-400 font-medium">
                  {" "}
                  ({criticalCount} crítico{criticalCount > 1 ? "s" : ""})
                </span>
              )}
            </p>
          </div>
        </div>
        <Link href="/materials">
          <Button variant="outline" size="sm" className="text-xs h-8">
            Ver Materiales
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </div>

      {/* Material cards - horizontal layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {materials.map((material) => {
          const severity = getStockSeverity(material.stock, material.minStock);
          const percentage = getStockPercentage(
            material.stock,
            material.minStock
          );
          const isCritical = severity === "critical";

          return (
            <div
              key={material.id}
              className={`flex items-center gap-3 p-3 rounded-lg border bg-white dark:bg-background ${
                isCritical
                  ? "border-red-200 dark:border-red-800"
                  : "border-amber-200 dark:border-amber-800"
              }`}
            >
              {/* Icon */}
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isCritical
                    ? "bg-red-100 dark:bg-red-900"
                    : "bg-amber-100 dark:bg-amber-900"
                }`}
              >
                {isCritical ? (
                  <AlertOctagon
                    className="w-4 h-4 text-red-600 dark:text-red-400"
                  />
                ) : (
                  <AlertTriangle
                    className="w-4 h-4 text-amber-600 dark:text-amber-400"
                  />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold truncate">
                    {material.name}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-[10px] shrink-0 px-1.5 py-0 ${
                      isCritical
                        ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800"
                        : "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800"
                    }`}
                  >
                    {isCritical ? "Crítico" : "Bajo"}
                  </Badge>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isCritical
                        ? "bg-red-500"
                        : "bg-amber-500"
                    }`}
                    style={{ width: `${Math.max(percentage, 2)}%` }}
                  />
                </div>

                {/* Stock numbers */}
                <div className="flex items-center justify-between mt-1">
                  <p
                    className={`text-xs font-semibold ${
                      isCritical
                        ? "text-red-600 dark:text-red-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {material.stock} {material.unit}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Mín: {material.minStock} {material.unit}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
