"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ClientAccountFiltersProps {
  currency: "ARS" | "USD" | "ALL";
  onCurrencyChange: (value: "ARS" | "USD" | "ALL") => void;
}

export function ClientAccountFilters({
  currency,
  onCurrencyChange,
}: ClientAccountFiltersProps) {
  return (
    <div className="flex items-center gap-4">
      <Select value={currency} onValueChange={onCurrencyChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Filtrar por moneda" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Todas las monedas</SelectItem>
          <SelectItem value="ARS">Solo Pesos (ARS)</SelectItem>
          <SelectItem value="USD">Solo Dólares (USD)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
