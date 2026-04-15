"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Download, FileSpreadsheet, FileText } from "lucide-react";

interface ExportButtonsProps {
  onExportCSV: () => void;
  onExportExcel: () => void;
  onExportPDF: () => void;
  disabled?: boolean;
  label?: string;
}

export function ExportButtons({
  onExportCSV,
  onExportExcel,
  onExportPDF,
  disabled = false,
  label = "datos",
}: ExportButtonsProps) {
  return (
    <TooltipProvider>
      <div className="flex gap-2">
        <UITooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={onExportCSV}
              disabled={disabled}
            >
              <Download className="w-4 h-4 mr-2" />
              CSV
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Exportar {label} a CSV</p>
          </TooltipContent>
        </UITooltip>
        <UITooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={onExportExcel}
              disabled={disabled}
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Excel
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Exportar {label} a Excel</p>
          </TooltipContent>
        </UITooltip>
        <UITooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={onExportPDF}
              disabled={disabled}
            >
              <FileText className="w-4 h-4 mr-2" />
              PDF
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Exportar {label} a PDF</p>
          </TooltipContent>
        </UITooltip>
      </div>
    </TooltipProvider>
  );
}
