"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Edit, Trash2, Package } from "lucide-react";
import { PricingService } from "@/lib/services";

interface Material {
  id: string;
  name: string;
  category: string;
  unit: string;
  current_stock: number;
  min_stock: number;
  avg_purchase_price_ars: number;
  avg_purchase_price_usd: number;
  current_sale_price_ars: number;
  current_sale_price_usd: number;
  margin_percentage: number;
  is_active: boolean;
}

interface MaterialListProps {
  materials: Material[];
  canEdit: boolean;
  canDelete: boolean;
  canViewPrices: boolean;
  onEdit: (material: Material) => void;
  onDelete: (materialId: string) => void;
  onAdjustStock: (material: Material) => void;
}

export function MaterialList({
  materials,
  canEdit,
  canDelete,
  canViewPrices,
  onEdit,
  onDelete,
  onAdjustStock,
}: MaterialListProps) {
  const getStockStatus = (current: number, min: number) => {
    if (current <= min)
      return { label: "Bajo", variant: "destructive" as const };
    if (current <= min * 1.5)
      return { label: "Medio", variant: "secondary" as const };
    return { label: "Normal", variant: "default" as const };
  };

  if (materials.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No se encontraron materiales con los filtros seleccionados
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Material</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Stock Actual</TableHead>
            <TableHead>Stock Mínimo</TableHead>
            <TableHead>Estado</TableHead>
            {canViewPrices && (
              <>
                <TableHead>Precio Compra ARS</TableHead>
                <TableHead>Precio Venta ARS</TableHead>
                <TableHead>Precio Compra USD</TableHead>
                <TableHead>Precio Venta USD</TableHead>
                <TableHead>Margen %</TableHead>
              </>
            )}
            {(canEdit || canDelete) && <TableHead>Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {materials.map((material) => {
            const status = getStockStatus(
              material.current_stock,
              material.min_stock
            );

            return (
              <TableRow key={material.id}>
                <TableCell className="font-medium">{material.name}</TableCell>
                <TableCell>{material.category}</TableCell>
                <TableCell>
                  {material.current_stock} {material.unit}
                </TableCell>
                <TableCell>
                  {material.min_stock} {material.unit}
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                {canViewPrices && (
                  <>
                    {/* Precio Compra ARS */}
                    <TableCell>
                      {material.avg_purchase_price_ars > 0
                        ? PricingService.formatCurrency(
                            material.avg_purchase_price_ars,
                            "ARS"
                          )
                        : "-"}
                    </TableCell>
                    {/* Precio Venta ARS */}
                    <TableCell>
                      {material.current_sale_price_ars > 0
                        ? PricingService.formatCurrency(
                            material.current_sale_price_ars,
                            "ARS"
                          )
                        : "-"}
                    </TableCell>
                    {/* Precio Compra USD */}
                    <TableCell>
                      {material.avg_purchase_price_usd > 0
                        ? PricingService.formatCurrency(
                            material.avg_purchase_price_usd,
                            "USD"
                          )
                        : "-"}
                    </TableCell>
                    {/* Precio Venta USD */}
                    <TableCell>
                      {material.current_sale_price_usd > 0
                        ? PricingService.formatCurrency(
                            material.current_sale_price_usd,
                            "USD"
                          )
                        : "-"}
                    </TableCell>
                    {/* Margen */}
                    <TableCell>{material.margin_percentage}%</TableCell>
                  </>
                )}
                {(canEdit || canDelete) && (
                  <TableCell>
                    <TooltipProvider>
                      <div className="flex items-center gap-2">
                        {canEdit && (
                          <>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onAdjustStock(material)}
                                >
                                  <Package className="w-4 h-4 mr-1" />
                                  Ajustar
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Ajustar stock del material</p>
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => onEdit(material)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Editar material</p>
                              </TooltipContent>
                            </Tooltip>
                          </>
                        )}
                        {canDelete && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onDelete(material.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Eliminar material</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TooltipProvider>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
