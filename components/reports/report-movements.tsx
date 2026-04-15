"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";
import { ReportService, ExportService, PricingService } from "@/lib/services";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { ExportButtons } from "@/components/shared";
import { useMemo } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface DailyMovement {
  date: string;
  income: number;
  expenses: number;
  net: number;
}

interface ReportMovementsProps {
  data: DailyMovement[];
  currency?: "ARS" | "USD";
}

export function ReportMovements({
  data,
  currency = "ARS",
}: ReportMovementsProps) {
  const colors = ReportService.getChartColors();
  const { showSuccess, handleError } = useErrorHandler();

  const currencySuffix = `_${currency}`;
  const currencyLabel = currency;

  const totals = useMemo(() => {
    const totalIncome = data.reduce((sum, d) => sum + d.income, 0);
    const totalExpenses = data.reduce((sum, d) => sum + d.expenses, 0);
    return {
      income: totalIncome,
      expenses: totalExpenses,
      net: totalIncome - totalExpenses,
    };
  }, [data]);

  const createPipeline = () =>
    ExportService.createExportPipeline(data).rename({
      date: "Fecha",
      income: "Ingresos",
      expenses: "Egresos",
      net: "Neto",
    });

  const handleExportCSV = () => {
    try {
      createPipeline()
        .format({
          Ingresos: (val) => PricingService.formatCurrency(val, currencyLabel),
          Egresos: (val) => PricingService.formatCurrency(val, currencyLabel),
          Neto: (val) => PricingService.formatCurrency(val, currencyLabel),
        })
        .exportCSV(`movimientos_diarios${currencySuffix}`);
      showSuccess("Movimientos exportados a CSV correctamente");
    } catch (error) {
      handleError(error, "Error al exportar movimientos");
    }
  };

  const handleExportExcel = () => {
    try {
      createPipeline()
        .format({
          Ingresos: (val) => val.toFixed(2),
          Egresos: (val) => val.toFixed(2),
          Neto: (val) => val.toFixed(2),
        })
        .exportExcel(`movimientos_diarios${currencySuffix}`);
      showSuccess("Movimientos exportados a Excel correctamente");
    } catch (error) {
      handleError(error, "Error al exportar movimientos");
    }
  };

  const handleExportPDF = () => {
    try {
      createPipeline()
        .format({
          Ingresos: (val) => PricingService.formatCurrency(val, currencyLabel),
          Egresos: (val) => PricingService.formatCurrency(val, currencyLabel),
          Neto: (val) => PricingService.formatCurrency(val, currencyLabel),
        })
        .exportPDF(`movimientos_diarios${currencySuffix}`, {
          title: "Reporte de Movimientos Diarios",
          subtitle: `Moneda: ${currency}`,
          orientation: "portrait",
        });
      showSuccess("Movimientos exportados a PDF correctamente");
    } catch (error) {
      handleError(error, "Error al exportar movimientos a PDF");
    }
  };

  const chartData = data.map((d) => ({
    date: new Date(d.date).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
    }),
    Ingresos: d.income,
    Egresos: d.expenses,
    Neto: d.net,
  }));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Movimientos Diarios</CardTitle>
            <CardDescription>Ingresos y egresos de caja por dia</CardDescription>
          </div>
          <ExportButtons
            onExportCSV={handleExportCSV}
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={data.length === 0}
            label="movimientos"
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Totales del periodo */}
        {data.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">Total Ingresos</p>
                <p className="text-sm font-bold text-green-700 dark:text-green-400">
                  {PricingService.formatCurrency(totals.income, currencyLabel)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
              <TrendingDown className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-xs text-muted-foreground">Total Egresos</p>
                <p className="text-sm font-bold text-red-700 dark:text-red-400">
                  {PricingService.formatCurrency(totals.expenses, currencyLabel)}
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-2 p-3 rounded-lg border ${
              totals.net >= 0
                ? "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900"
                : "bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-900"
            }`}>
              <Minus className={`h-4 w-4 ${totals.net >= 0 ? "text-blue-600" : "text-orange-600"}`} />
              <div>
                <p className="text-xs text-muted-foreground">Balance Neto</p>
                <p className={`text-sm font-bold ${
                  totals.net >= 0
                    ? "text-blue-700 dark:text-blue-400"
                    : "text-orange-700 dark:text-orange-400"
                }`}>
                  {PricingService.formatCurrency(totals.net, currencyLabel)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Grafico */}
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData} barGap={2} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(val) =>
                  val >= 1000 ? `${(val / 1000).toFixed(0)}k` : String(val)
                }
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  PricingService.formatCurrency(value, currencyLabel),
                  name,
                ]}
                labelFormatter={(label) => `Fecha: ${label}`}
                contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
              />
              <Legend />
              <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
              <Bar
                dataKey="Ingresos"
                fill={colors.income}
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
              <Bar
                dataKey="Egresos"
                fill={colors.expense}
                radius={[4, 4, 0, 0]}
                maxBarSize={50}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[350px] text-muted-foreground">
            No hay datos para mostrar en el periodo seleccionado
          </div>
        )}
      </CardContent>
    </Card>
  );
}
