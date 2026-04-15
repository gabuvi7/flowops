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

interface ClientFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterType: "all" | "particular" | "business" | "special";
  onTypeChange: (value: "all" | "particular" | "business" | "special") => void;
  showDeleted: boolean;
  onShowDeletedChange: (value: boolean) => void;
  canViewDeleted: boolean;
}

export function ClientFilters({
  searchTerm,
  onSearchChange,
  filterType,
  onTypeChange,
  showDeleted,
  onShowDeletedChange,
  canViewDeleted,
}: ClientFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Búsqueda */}
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar cliente..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8"
        />
      </div>

      {/* Filtro por tipo */}
      <Select value={filterType} onValueChange={onTypeChange}>
        <SelectTrigger>
          <SelectValue placeholder="Tipo de cliente" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los tipos</SelectItem>
          {/* <SelectItem value="particular">Particulares (sin c.c.)</SelectItem> */}
          <SelectItem value="business">No Particulares (con c.c.)</SelectItem>
          <SelectItem value="special">Especiales (con comisión)</SelectItem>
        </SelectContent>
      </Select>

      {/* Filtro de eliminados (solo para administradores) */}
      {canViewDeleted && (
        <Select
          value={showDeleted ? "deleted" : "active"}
          onValueChange={(value) => onShowDeletedChange(value === "deleted")}
        >
          <SelectTrigger>
            <SelectValue placeholder="Estado del cliente" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Solo activos</SelectItem>
            <SelectItem value="deleted">Incluir eliminados</SelectItem>
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
