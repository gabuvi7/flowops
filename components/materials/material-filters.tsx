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

interface MaterialFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterCategory: string;
  onCategoryChange: (value: string) => void;
  filterStock: "all" | "low" | "normal" | "high";
  onStockChange: (value: "all" | "low" | "normal" | "high") => void;
  categories: string[];
}

export function MaterialFilters({
  searchTerm,
  onSearchChange,
  filterCategory,
  onCategoryChange,
  filterStock,
  onStockChange,
  categories,
}: MaterialFiltersProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Búsqueda */}
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar material..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8"
        />
      </div>

      {/* Filtro por categoría */}
      <Select value={filterCategory} onValueChange={onCategoryChange}>
        <SelectTrigger>
          <SelectValue placeholder="Categoría" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas las categorías</SelectItem>
          {categories.map((category) => (
            <SelectItem key={category} value={category}>
              {category}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Filtro por nivel de stock */}
      <Select value={filterStock} onValueChange={onStockChange}>
        <SelectTrigger>
          <SelectValue placeholder="Nivel de stock" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los niveles</SelectItem>
          <SelectItem value="low">Stock bajo</SelectItem>
          <SelectItem value="normal">Stock normal</SelectItem>
          <SelectItem value="high">Stock alto</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
