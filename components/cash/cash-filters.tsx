"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CashFiltersProps {
  filterType: "all" | "ingreso" | "egreso";
  onTypeChange: (value: "all" | "ingreso" | "egreso") => void;
  filterCurrency: "all" | "ARS" | "USD";
  onCurrencyChange: (value: "all" | "ARS" | "USD") => void;
}

export function CashFilters({
  filterType,
  onTypeChange,
  filterCurrency,
  onCurrencyChange,
}: CashFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Filtro por tipo */}
      <Select value={filterType} onValueChange={onTypeChange}>
        <SelectTrigger>
          <SelectValue placeholder="Tipo de movimiento" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los movimientos</SelectItem>
          <SelectItem value="ingreso">Ingresos</SelectItem>
          <SelectItem value="egreso">Egresos</SelectItem>
        </SelectContent>
      </Select>

      {/* Filtro por moneda */}
      <Select value={filterCurrency} onValueChange={onCurrencyChange}>
        <SelectTrigger>
          <SelectValue placeholder="Moneda" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas las monedas</SelectItem>
          <SelectItem value="ARS">Pesos (ARS)</SelectItem>
          <SelectItem value="USD">Dólares (USD)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
