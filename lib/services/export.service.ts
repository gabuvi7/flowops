/**
 * Export Service
 * Servicio para exportar datos a CSV, Excel, PDF
 */

import Papa from "papaparse";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { branding } from "@/lib/branding";

interface ExportOptions {
  filename?: string;
  columns?: string[];
  dateFormat?: "short" | "long";
}

interface PDFExportOptions extends ExportOptions {
  title?: string;
  subtitle?: string;
  orientation?: "portrait" | "landscape";
}

/**
 * Exportar datos a CSV
 */
export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  options: ExportOptions = {}
): void {
  const { filename = "export", columns } = options;

  // Filtrar columnas si se especifican
  const filteredData = columns
    ? data.map((row) =>
        columns.reduce((obj, col) => {
          if (col in row) obj[col] = row[col];
          return obj;
        }, {} as Record<string, any>)
      )
    : data;

  // Convertir a CSV
  const csv = Papa.unparse(filteredData, {
    quotes: true,
    header: true,
  });

  // Agregar BOM para Excel (UTF-8)
  const bom = "\uFEFF";
  const csvWithBom = bom + csv;

  // Crear blob y descargar
  const blob = new Blob([csvWithBom], { type: "text/csv;charset=utf-8;" });
  downloadBlob(blob, `${filename}_${getTimestamp()}.csv`);
}

/**
 * Exportar datos a formato Excel-compatible (CSV con encoding especial)
 */
export function exportToExcel<T extends Record<string, any>>(
  data: T[],
  options: ExportOptions = {}
): void {
  exportToCSV(data, options);
}

/**
 * Exportar datos a PDF con tabla formateada
 */
export function exportToPDF<T extends Record<string, any>>(
  data: T[],
  options: PDFExportOptions = {}
): void {
  const {
    filename = "export",
    columns,
    title = "Reporte",
    subtitle,
    orientation = "portrait",
  } = options;

  const filteredData = columns
    ? data.map((row) =>
        columns.reduce((obj, col) => {
          if (col in row) obj[col] = row[col];
          return obj;
        }, {} as Record<string, any>)
      )
    : data;

  if (filteredData.length === 0) return;

  const doc = new jsPDF({ orientation, unit: "mm", format: "a4" });

  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 15;

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, pageWidth / 2, yPos, { align: "center" });
  yPos += 8;

  if (subtitle) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(subtitle, pageWidth / 2, yPos, { align: "center" });
    yPos += 6;
  }

  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text(
    `Generado: ${new Date().toLocaleDateString("es-AR")} ${new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );
  yPos += 4;

  const headers = Object.keys(filteredData[0]);
  const body = filteredData.map((row) =>
    headers.map((h) => {
      const val = row[h];
      if (val === null || val === undefined) return "";
      return String(val);
    })
  );

  autoTable(doc, {
    startY: yPos,
    head: [headers],
    body,
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    margin: { left: 10, right: 10 },
    didDrawPage: (data) => {
      const pageCount = doc.getNumberOfPages();
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.text(
        `${branding.productName} - Pagina ${data.pageNumber} de ${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 8,
        { align: "center" }
      );
    },
  });

  doc.save(`${filename}_${getTimestamp()}.pdf`);
}

/**
 * Formatear datos para exportación
 * Convierte fechas, números y valores especiales a formato legible
 */
export function formatDataForExport<T extends Record<string, any>>(
  data: T[],
  formatters?: Record<string, (value: any) => string>
): Record<string, any>[] {
  return data.map((row) => {
    const formattedRow: Record<string, any> = {};

    for (const [key, value] of Object.entries(row)) {
      // Usar formatter personalizado si existe
      if (formatters && formatters[key]) {
        formattedRow[key] = formatters[key](value);
        continue;
      }

      // Auto-formateo por tipo
      if (value === null || value === undefined) {
        formattedRow[key] = "";
      } else if (value instanceof Date) {
        formattedRow[key] = value.toLocaleDateString("es-AR");
      } else if (typeof value === "boolean") {
        formattedRow[key] = value ? "Sí" : "No";
      } else if (typeof value === "object") {
        formattedRow[key] = JSON.stringify(value);
      } else {
        formattedRow[key] = value;
      }
    }

    return formattedRow;
  });
}

/**
 * Renombrar columnas para exportación
 * Convierte nombres técnicos a nombres legibles en español
 */
export function renameColumns<T extends Record<string, any>>(
  data: T[],
  columnMap: Record<string, string>
): Record<string, any>[] {
  return data.map((row) => {
    const renamedRow: Record<string, any> = {};

    for (const [key, value] of Object.entries(row)) {
      const newKey = columnMap[key] || key;
      renamedRow[newKey] = value;
    }

    return renamedRow;
  });
}

/**
 * Helper: Descargar blob
 */
function downloadBlob(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * Helper: Obtener timestamp para nombre de archivo
 */
function getTimestamp(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}${month}${day}_${hours}${minutes}`;
}

/**
 * Crear pipeline de exportación
 * Permite encadenar transformaciones antes de exportar
 */
export class ExportPipeline<T extends Record<string, any>> {
  private data: T[];
  private transformations: Array<(data: any[]) => any[]> = [];

  constructor(data: T[]) {
    this.data = data;
  }

  /**
   * Agregar transformación al pipeline
   */
  transform(fn: (data: any[]) => any[]): this {
    this.transformations.push(fn);
    return this;
  }

  /**
   * Formatear datos
   */
  format(formatters?: Record<string, (value: any) => string>): this {
    return this.transform((data) => formatDataForExport(data, formatters));
  }

  /**
   * Renombrar columnas
   */
  rename(columnMap: Record<string, string>): this {
    return this.transform((data) => renameColumns(data, columnMap));
  }

  /**
   * Seleccionar columnas específicas
   */
  select(columns: string[]): this {
    return this.transform((data) =>
      data.map((row) =>
        columns.reduce((obj, col) => {
          if (col in row) obj[col] = row[col];
          return obj;
        }, {} as Record<string, any>)
      )
    );
  }

  /**
   * Filtrar filas
   */
  filter(predicate: (row: any) => boolean): this {
    return this.transform((data) => data.filter(predicate));
  }

  /**
   * Ejecutar pipeline y exportar
   */
  exportCSV(filename: string): void {
    let result = [...this.data];

    // Aplicar todas las transformaciones
    for (const transform of this.transformations) {
      result = transform(result);
    }

    exportToCSV(result, { filename });
  }

  /**
   * Ejecutar pipeline y exportar a Excel
   */
  exportExcel(filename: string): void {
    let result = [...this.data];

    for (const transform of this.transformations) {
      result = transform(result);
    }

    exportToExcel(result, { filename });
  }

  /**
   * Ejecutar pipeline y exportar a PDF
   */
  exportPDF(
    filename: string,
    options?: { title?: string; subtitle?: string; orientation?: "portrait" | "landscape" }
  ): void {
    let result = [...this.data];

    for (const transform of this.transformations) {
      result = transform(result);
    }

    exportToPDF(result, { filename, ...options });
  }

  /**
   * Obtener resultado sin exportar
   */
  get(): any[] {
    let result = [...this.data];

    for (const transform of this.transformations) {
      result = transform(result);
    }

    return result;
  }
}

/**
 * Helper: Crear pipeline de exportación
 */
export function createExportPipeline<T extends Record<string, any>>(
  data: T[]
): ExportPipeline<T> {
  return new ExportPipeline(data);
}
