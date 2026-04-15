"use client";

import { useMemo, useState, useCallback } from "react";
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
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { ReportService, ExportService, PricingService } from "@/lib/services";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { ExportButtons, Pagination } from "@/components/shared";
import type { Database } from "@/types/database";

type Client = Database["public"]["Tables"]["clients"]["Row"];
type Ticket = Database["public"]["Tables"]["tickets"]["Row"];

type ViewFilter = "top10" | "all";
type SortDirection = "asc" | "desc";
type SortableColumn = "cliente" | "transacciones" | "facturadoARS" | "facturadoUSD" | "saldoCtaCteARS" | "saldoCtaCteUSD";

interface ColumnSort {
  column: SortableColumn;
  direction: SortDirection;
}

interface ClientRow {
  cliente: string;
  transacciones: number;
  facturadoARS: number;
  facturadoUSD: number;
  saldoCtaCteARS: number;
  saldoCtaCteUSD: number;
}

interface ReportClientsProps {
  clients: Client[];
  tickets: Ticket[];
}

const VIEW_OPTIONS: { value: ViewFilter; label: string }[] = [
  { value: "top10", label: "Top 10" },
  { value: "all", label: "Todos los clientes" },
];

export function ReportClients({ clients, tickets }: ReportClientsProps) {
  const { showSuccess, handleError } = useErrorHandler();
  const [viewFilter, setViewFilter] = useState<ViewFilter>("top10");
  const [columnSort, setColumnSort] = useState<ColumnSort>({
    column: "transacciones",
    direction: "desc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const allData = useMemo(() => {
    return ReportService.getClientsData(clients, tickets, {
      sortBy: "transacciones",
    });
  }, [clients, tickets]);

  const sortedData = useMemo(() => {
    const sorted = [...allData];
    const { column, direction } = columnSort;
    const mult = direction === "desc" ? -1 : 1;

    sorted.sort((a, b) => {
      const aVal = a[column];
      const bVal = b[column];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return mult * aVal.localeCompare(bVal, "es");
      }
      return mult * ((aVal as number) - (bVal as number));
    });

    return sorted;
  }, [allData, columnSort]);

  const displayData = useMemo(() => {
    if (viewFilter === "top10") return sortedData.slice(0, 10);
    return sortedData;
  }, [sortedData, viewFilter]);

  const paginatedData = useMemo(() => {
    if (viewFilter === "top10") return displayData;
    const start = (currentPage - 1) * itemsPerPage;
    return displayData.slice(start, start + itemsPerPage);
  }, [displayData, viewFilter, currentPage, itemsPerPage]);

  const totalPages = viewFilter === "all"
    ? Math.ceil(displayData.length / itemsPerPage)
    : 1;

  const handleSort = useCallback((column: SortableColumn) => {
    setColumnSort((prev) => ({
      column,
      direction: prev.column === column && prev.direction === "desc" ? "asc" : "desc",
    }));
    setCurrentPage(1);
  }, []);

  const handleViewChange = useCallback((v: string) => {
    setViewFilter(v as ViewFilter);
    setCurrentPage(1);
  }, []);

  const handleItemsPerPageChange = useCallback((n: number) => {
    setItemsPerPage(n);
    setCurrentPage(1);
  }, []);

  const SortIcon = ({ column }: { column: SortableColumn }) => {
    if (columnSort.column !== column) {
      return <ArrowUpDown className="h-3 w-3 ml-1 opacity-40" />;
    }
    return columnSort.direction === "desc"
      ? <ArrowDown className="h-3 w-3 ml-1" />
      : <ArrowUp className="h-3 w-3 ml-1" />;
  };

  const sortableHeaderClass = "cursor-pointer select-none hover:text-foreground transition-colors";

  const createPipeline = () => {
    const exportData = displayData.map((c) => {
      const row: Record<string, any> = {
        Cliente: c.cliente,
        Transacciones: c.transacciones,
      };
      row["Facturado ARS"] = c.facturadoARS;
      row["Saldo Cta. Cte. ARS"] = c.saldoCtaCteARS;
      row["Facturado USD"] = c.facturadoUSD;
      row["Saldo Cta. Cte. USD"] = c.saldoCtaCteUSD;
      return row;
    });
    return ExportService.createExportPipeline(exportData);
  };

  const moneyFormatters = () => ({
    "Facturado ARS": (v: any) => PricingService.formatCurrency(v, "ARS"),
    "Saldo Cta. Cte. ARS": (v: any) => PricingService.formatCurrency(v, "ARS"),
    "Facturado USD": (v: any) => PricingService.formatCurrency(v, "USD"),
    "Saldo Cta. Cte. USD": (v: any) => PricingService.formatCurrency(v, "USD"),
  });

  const handleExportCSV = () => {
    try {
      createPipeline().format(moneyFormatters()).exportCSV("reporte_clientes");
      showSuccess("Clientes exportados a CSV correctamente");
    } catch (error) {
      handleError(error, "Error al exportar clientes");
    }
  };

  const handleExportExcel = () => {
    try {
      createPipeline()
        .format({
          "Facturado ARS": (v) => v?.toFixed(2) ?? "0.00",
          "Saldo Cta. Cte. ARS": (v) => v?.toFixed(2) ?? "0.00",
          "Facturado USD": (v) => v?.toFixed(2) ?? "0.00",
          "Saldo Cta. Cte. USD": (v) => v?.toFixed(2) ?? "0.00",
        })
        .exportExcel("reporte_clientes");
      showSuccess("Clientes exportados a Excel correctamente");
    } catch (error) {
      handleError(error, "Error al exportar clientes");
    }
  };

  const handleExportPDF = () => {
    try {
      const viewLabel = VIEW_OPTIONS.find((o) => o.value === viewFilter)?.label ?? "";
      createPipeline()
        .format(moneyFormatters())
        .exportPDF("reporte_clientes", {
          title: "Reporte de Clientes",
          subtitle: viewLabel,
          orientation: "landscape",
        });
      showSuccess("Clientes exportados a PDF correctamente");
    } catch (error) {
      handleError(error, "Error al exportar clientes a PDF");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Reporte de Clientes</CardTitle>
            <CardDescription>
              {displayData.length} clientes
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Select value={viewFilter} onValueChange={handleViewChange}>
              <SelectTrigger className="w-[185px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VIEW_OPTIONS.map((opt) => (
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
              disabled={displayData.length === 0}
              label="clientes"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {displayData.length > 0 ? (
          <div className="space-y-2">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className={sortableHeaderClass}
                      onClick={() => handleSort("cliente")}
                    >
                      <div className="flex items-center">
                        Cliente
                        <SortIcon column="cliente" />
                      </div>
                    </TableHead>
                    <TableHead
                      className={`text-center ${sortableHeaderClass}`}
                      onClick={() => handleSort("transacciones")}
                    >
                      <div className="flex items-center justify-center">
                        Transacciones
                        <SortIcon column="transacciones" />
                      </div>
                    </TableHead>
                    <TableHead
                      className={`text-right ${sortableHeaderClass}`}
                      onClick={() => handleSort("facturadoARS")}
                    >
                      <div className="flex items-center justify-end">
                        Facturado ARS
                        <SortIcon column="facturadoARS" />
                      </div>
                    </TableHead>
                    <TableHead
                      className={`text-right ${sortableHeaderClass}`}
                      onClick={() => handleSort("saldoCtaCteARS")}
                    >
                      <div className="flex items-center justify-end">
                        Saldo Cta. Cte. ARS
                        <SortIcon column="saldoCtaCteARS" />
                      </div>
                    </TableHead>
                    <TableHead
                      className={`text-right ${sortableHeaderClass}`}
                      onClick={() => handleSort("facturadoUSD")}
                    >
                      <div className="flex items-center justify-end">
                        Facturado USD
                        <SortIcon column="facturadoUSD" />
                      </div>
                    </TableHead>
                    <TableHead
                      className={`text-right ${sortableHeaderClass}`}
                      onClick={() => handleSort("saldoCtaCteUSD")}
                    >
                      <div className="flex items-center justify-end">
                        Saldo Cta. Cte. USD
                        <SortIcon column="saldoCtaCteUSD" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((client) => (
                    <TableRow key={client.cliente}>
                      <TableCell className="font-medium">
                        {client.cliente}
                      </TableCell>
                      <TableCell className="text-center font-mono">
                        {client.transacciones}
                      </TableCell>
                      <TableCell className="text-right">
                        {PricingService.formatCurrency(client.facturadoARS, "ARS")}
                      </TableCell>
                      <TableCell className={`text-right ${
                        client.saldoCtaCteARS < 0 ? "text-red-600 font-semibold" :
                        client.saldoCtaCteARS > 0 ? "text-green-600" : ""
                      }`}>
                        {PricingService.formatCurrency(client.saldoCtaCteARS, "ARS")}
                      </TableCell>
                      <TableCell className="text-right">
                        {PricingService.formatCurrency(client.facturadoUSD, "USD")}
                      </TableCell>
                      <TableCell className={`text-right ${
                        client.saldoCtaCteUSD < 0 ? "text-red-600 font-semibold" :
                        client.saldoCtaCteUSD > 0 ? "text-green-600" : ""
                      }`}>
                        {PricingService.formatCurrency(client.saldoCtaCteUSD, "USD")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {viewFilter === "all" && totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={displayData.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={handleItemsPerPageChange}
                itemLabel="clientes"
              />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No hay clientes con actividad en el periodo seleccionado
          </div>
        )}
      </CardContent>
    </Card>
  );
}
