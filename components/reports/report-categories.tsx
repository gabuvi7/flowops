"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { ReportService, ExportService, PricingService } from "@/lib/services";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { ExportButtons } from "@/components/shared";

interface CategoryData {
  category: string;
  income: number;
  expenses: number;
  total: number;
}

interface ReportCategoriesProps {
  data: CategoryData[];
}

export function ReportCategories({ data }: ReportCategoriesProps) {
  const colors = ReportService.getChartColors().primary;
  const { showSuccess, handleError } = useErrorHandler();

  const createPipeline = () =>
    ExportService.createExportPipeline(data).rename({
      category: "Categoria",
      income: "Ingresos",
      expenses: "Egresos",
      total: "Total",
    });

  const handleExportCSV = () => {
    try {
      createPipeline()
        .format({
          Ingresos: (val) => PricingService.formatCurrency(val, "ARS"),
          Egresos: (val) => PricingService.formatCurrency(val, "ARS"),
          Total: (val) => PricingService.formatCurrency(val, "ARS"),
        })
        .exportCSV("reporte_categorias");
      showSuccess("Categorias exportadas a CSV correctamente");
    } catch (error) {
      handleError(error, "Error al exportar categorias");
    }
  };

  const handleExportExcel = () => {
    try {
      createPipeline()
        .format({
          Ingresos: (val) => val.toFixed(2),
          Egresos: (val) => val.toFixed(2),
          Total: (val) => val.toFixed(2),
        })
        .exportExcel("reporte_categorias");
      showSuccess("Categorias exportadas a Excel correctamente");
    } catch (error) {
      handleError(error, "Error al exportar categorias");
    }
  };

  const handleExportPDF = () => {
    try {
      createPipeline()
        .format({
          Ingresos: (val) => PricingService.formatCurrency(val, "ARS"),
          Egresos: (val) => PricingService.formatCurrency(val, "ARS"),
          Total: (val) => PricingService.formatCurrency(val, "ARS"),
        })
        .exportPDF("reporte_categorias", {
          title: "Reporte por Categorias",
          subtitle: "Distribucion de ingresos y egresos por categoria",
          orientation: "portrait",
        });
      showSuccess("Categorias exportadas a PDF correctamente");
    } catch (error) {
      handleError(error, "Error al exportar categorias a PDF");
    }
  };

  const chartData = data.map((cat, index) => ({
    name: cat.category,
    value: cat.total,
    color: colors[index % colors.length],
  }));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Distribucion por Categorias</CardTitle>
            <CardDescription>
              Total de movimientos agrupados por categoria
            </CardDescription>
          </div>
          <ExportButtons
            onExportCSV={handleExportCSV}
            onExportExcel={handleExportExcel}
            onExportPDF={handleExportPDF}
            disabled={data.length === 0}
            label="categorias"
          />
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: Record<string, any>) =>
                    `${props.name}: ${(Number(props.percent) * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `$${Number(value).toLocaleString()}`}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-4">
              <h3 className="font-semibold">Resumen por Categoria</h3>
              <div className="space-y-2">
                {data.map((cat, index) => (
                  <div
                    key={cat.category}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{
                          backgroundColor: colors[index % colors.length],
                        }}
                      />
                      <span className="font-medium">{cat.category}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {PricingService.formatCurrency(cat.total, "ARS")}
                      </div>
                      <div className="text-xs space-x-2">
                        {cat.income > 0 && (
                          <span className="text-green-600">
                            +{PricingService.formatCurrency(cat.income, "ARS")}
                          </span>
                        )}
                        {cat.expenses > 0 && (
                          <span className="text-red-600">
                            -{PricingService.formatCurrency(cat.expenses, "ARS")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-[350px] text-muted-foreground">
            No hay datos para mostrar en el periodo seleccionado
          </div>
        )}
      </CardContent>
    </Card>
  );
}
