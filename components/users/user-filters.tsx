"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UserFiltersProps {
  filterRole: "all" | "Administrador" | "Operador" | "Consultor";
  onRoleChange: (
    value: "all" | "Administrador" | "Operador" | "Consultor"
  ) => void;
  filterStatus: "all" | "active" | "inactive";
  onStatusChange: (value: "all" | "active" | "inactive") => void;
}

export function UserFilters({
  filterRole,
  onRoleChange,
  filterStatus,
  onStatusChange,
}: UserFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Filtro por rol */}
      <Select value={filterRole} onValueChange={onRoleChange}>
        <SelectTrigger>
          <SelectValue placeholder="Filtrar por rol" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los roles</SelectItem>
          <SelectItem value="Administrador">Administradores</SelectItem>
          <SelectItem value="Operador">Operadores</SelectItem>
          <SelectItem value="Consultor">Consultores</SelectItem>
        </SelectContent>
      </Select>

      {/* Filtro por estado */}
      <Select value={filterStatus} onValueChange={onStatusChange}>
        <SelectTrigger>
          <SelectValue placeholder="Filtrar por estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los estados</SelectItem>
          <SelectItem value="active">Activos</SelectItem>
          <SelectItem value="inactive">Inactivos</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
