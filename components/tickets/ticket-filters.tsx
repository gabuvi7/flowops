"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

interface TicketFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterType: "all" | "ingreso" | "egreso";
  onTypeChange: (value: "all" | "ingreso" | "egreso") => void;
  filterStatus: "all" | "pendiente" | "pagada" | "cancelada";
  onStatusChange: (value: "all" | "pendiente" | "pagada" | "cancelada") => void;
  filterCurrency: "all" | "ARS" | "USD";
  onCurrencyChange: (value: "all" | "ARS" | "USD") => void;
}

export function TicketFilters({
  searchTerm,
  onSearchChange,
  filterType,
  onTypeChange,
  filterStatus,
  onStatusChange,
  filterCurrency,
  onCurrencyChange,
}: TicketFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Búsqueda */}
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por número..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8"
        />
      </div>

      {/* Filtro por tipo */}
      <Select value={filterType} onValueChange={onTypeChange}>
        <SelectTrigger>
          <SelectValue placeholder="Tipo de boleta" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los tipos</SelectItem>
          <SelectItem value="ingreso">Ingreso (Compra)</SelectItem>
          <SelectItem value="egreso">Egreso (Venta)</SelectItem>
        </SelectContent>
      </Select>

      {/* Filtro por estado */}
      <Select value={filterStatus} onValueChange={onStatusChange}>
        <SelectTrigger>
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los estados</SelectItem>
          <SelectItem value="pendiente">Pendiente</SelectItem>
          <SelectItem value="pagada">Pagada</SelectItem>
          <SelectItem value="cancelada">Cancelada</SelectItem>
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
