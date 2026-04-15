"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ReportService, ExportService, PricingService } from "@/lib/services";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { ExportButtons } from "@/components/shared";
import { AlertTriangle } from "lucide-react";
import type { Database } from "@/types/database";

type Material = Database["public"]["Tables"]["materials"]["Row"];

type StockFilter = "top10" | "bottom10" | "all";

interface ReportMaterialsProps {
  materials: Material[];
  currency: "ARS" | "USD";
}

const UNIT_LABELS: Record<string, string> = {
  kg: "Kg",
  ton: "Ton",
  unidad: "Uni",
  metro: "Mt",
};

const FILTER_OPTIONS: { value: StockFilter; label: string }[] = [
  { value: "top10", label: "Mayor stock (Top 10)" },
  { value: "bottom10", label: "Menor stock (Top 10)" },
  { value: "all", label: "Todos los materiales" },
];

export function ReportMaterials({ materials, currency }: ReportMaterialsProps) {
  const colors = ReportService.getChartColors();
  const { showSuccess, handleError } = useErrorHandler();
  const [stockFilter, setStockFilter] = useState<StockFilter>("top10");

  const data = useMemo(() => {
    const sort = stockFilter === "bottom10" ? "least" : "most";
    const limit = stockFilter === "all" ? undefined : 10;
    return ReportService.getMaterialsData(materials, { sort, limit });
  }, [materials, stockFilter]);

  const filterLabel = FILTER_OPTIONS.find((o) => o.value === stockFilter)?.label ?? "";

  const createPipeline = () => {
    const exportData = data.map((m) => {
      const row: Record<string, any> = {
        Material: m.material,
        Stock: `${m.stock} ${UNIT_LABELS[m.unidad] ?? m.unidad}`,
        "Stock Minimo": m.minStock,
      };
      if (currency === "ARS") {
        row["Precio Compra ARS"] = m.precioCompraARS;
        row["Precio Venta ARS"] = m.precioVentaARS;
        row["Valor Stock ARS"] = m.valorARS;
      } else {
        row["Precio Compra USD"] = m.precioCompraUSD;
        row["Precio Venta USD"] = m.precioVentaUSD;
        row["Valor Stock USD"] = m.valorUSD;
      }
      return row;
    });
    return ExportService.createExportPipeline(exportData);
  };

  const formatMoney = (val: any, cur: "ARS" | "USD") =>
    val ? PricingService.formatCurrency(Number(val), cur) : "-";

  const handleExportCSV = () => {
    try {
      createPipeline()
        .format({
          "Precio Compra ARS": (v) => formatMoney(v, "ARS"),
          "Precio Venta ARS": (v) => formatMoney(v, "ARS"),
          "Valor Stock ARS": (v) => formatMoney(v, "ARS"),
          "Precio Compra USD": (v) => formatMoney(v, "USD"),
          "Precio Venta USD": (v) => formatMoney(v, "USD"),
          "Valor Stock USD": (v) => formatMoney(v, "USD"),
        })
        .exportCSV("reporte_materiales");
      showSuccess("Materiales exportados a CSV correctamente");
    } catch (error) {
      handleError(error, "Error al exportar materiales");
    }
  };

  const handleExportExcel = () => {
    try {
      createPipeline()
        .format({
          "Precio Compra ARS": (v) => v?.toFixed(2) ?? "0.00",
          "Precio Venta ARS": (v) => v?.toFixed(2) ?? "0.00",
          "Valor Stock ARS": (v) => v?.toFixed(2) ?? "0.00",
          "Precio Compra USD": (v) => v?.toFixed(2) ?? "0.00",
          "Precio Venta USD": (v) => v?.toFixed(2) ?? "0.00",
          "Valor Stock USD": (v) => v?.toFixed(2) ?? "0.00",
        })
        .exportExcel("reporte_materiales");
      showSuccess("Materiales exportados a Excel correctamente");
    } catch (error) {
      handleError(error, "Error al exportar materiales");
    }
  };

  const handleExportPDF = () => {
    try {
      createPipeline()
        .format({
          "Precio Compra ARS": (v) => formatMoney(v, "ARS"),
          "Precio Venta ARS": (v) => formatMoney(v, "ARS"),
          "Valor Stock ARS": (v) => formatMoney(v, "ARS"),
          "Precio Compra USD": (v) => formatMoney(v, "USD"),
          "Precio Venta USD": (v) => formatMoney(v, "USD"),
          "Valor Stock USD": (v) => formatMoney(v, "USD"),
        })
        .exportPDF("reporte_materiales", {
          title: "Reporte de Materiales",
          subtitle: filterLabel,
          orientation: "portrait",
        });
      showSuccess("Materiales exportados a PDF correctamente");
    } catch (error) {
      handleError(error, "Error al exportar materiales a PDF");
    }
  };

  const chartData = useMemo(() => {
    const items = stockFilter === "all" ? data.slice(0, 20) : data;
    return items.map((m) => ({
      name: m.material,
      stock: m.stock,
      minStock: m.minStock,
      isLow: m.stock < m.minStock,
    }));
  }, [data, stockFilter]);

  const chartHeight = Math.max(300, chartData.length * 36);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Reporte de Materiales</CardTitle>
            <CardDescription>
              {data.length} materiales &middot; {filterLabel}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Select
              value={stockFilter}
              onValueChange={(v) => setStockFilter(v as StockFilter)}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FILTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ExportButtons
              onExportCSV={handleExportCSV}
              onExportExcel={handleExportExcel}
              onExportPDF={handleExportPDF}
              disabled={data.length === 0}
              label="materiales"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {data.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={chartHeight}>
              <BarChart data={chartData} layout="vertical" barCategoryGap="15%">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={140}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number, name: string) => {
                    if (name === "Stock Minimo") return [value, name];
                    return [value, "Stock Actual"];
                  }}
                  contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
                />
                <Bar dataKey="stock" name="Stock Actual" radius={[0, 4, 4, 0]} maxBarSize={28}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.isLow ? colors.expense : colors.income}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="minStock"
                  name="Stock Minimo"
                  fill="#94a3b8"
                  radius={[0, 4, 4, 0]}
                  maxBarSize={12}
                  opacity={0.5}
                />
              </BarChart>
            </ResponsiveContainer>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead className="text-center">Stock</TableHead>
                    <TableHead className="text-center">Min.</TableHead>
                    <TableHead className="text-right">P. Compra {currency}</TableHead>
                    <TableHead className="text-right">P. Venta {currency}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((m) => {
                    const isLow = m.stock < m.minStock;
                    return (
                      <TableRow key={m.material}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {isLow && (
                              <AlertTriangle className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                            )}
                            {m.material}
                          </div>
                        </TableCell>
                        <TableCell className={`text-center font-mono ${isLow ? "text-orange-600 font-bold" : ""}`}>
                          {m.stock} {UNIT_LABELS[m.unidad] ?? m.unidad}
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground font-mono">
                          {m.minStock}
                        </TableCell>
                        <TableCell className="text-right">
                          {(currency === "ARS" ? m.precioCompraARS : m.precioCompraUSD) > 0
                            ? PricingService.formatCurrency(
                                currency === "ARS" ? m.precioCompraARS : m.precioCompraUSD,
                                currency
                              )
                            : <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell className="text-right">
                          {(currency === "ARS" ? m.precioVentaARS : m.precioVentaUSD) > 0
                            ? PricingService.formatCurrency(
                                currency === "ARS" ? m.precioVentaARS : m.precioVentaUSD,
                                currency
                              )
                            : <span className="text-muted-foreground">-</span>}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-[400px] text-muted-foreground">
            No hay materiales para mostrar
          </div>
        )}
      </CardContent>
    </Card>
  );
}
