"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Plus, X } from "lucide-react";
import { PricingService } from "@/lib/services";

export interface FormMaterial {
  materialId: string;
  materialName: string;
  quantity: number;
  unitPrice: number;
  discountPercentage: number;
  subtotal: number;
}

interface Material {
  id: string;
  name: string;
  current_sale_price_ars: number;
  current_sale_price_usd: number;
  avg_purchase_price_ars: number;
  avg_purchase_price_usd: number;
  unit: string;
}

interface TicketItemsFormProps {
  materials: Material[];
  formMaterials: FormMaterial[];
  currency: "ARS" | "USD";
  ticketType: "ingreso" | "egreso";
  onAddMaterial: () => void;
  onRemoveMaterial: (index: number) => void;
  onUpdateMaterial: (
    index: number,
    field: keyof FormMaterial,
    value: any
  ) => void;
}

export function TicketItemsForm({
  materials,
  formMaterials,
  currency,
  ticketType,
  onAddMaterial,
  onRemoveMaterial,
  onUpdateMaterial,
}: TicketItemsFormProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Materiales</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAddMaterial}
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Material
        </Button>
      </div>

      {formMaterials.map((item, index) => {
        const material = materials.find((m) => m.id === item.materialId);

        return (
          <div
            key={index}
            className="border rounded-lg p-3 space-y-3 bg-muted/50"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium">Material {index + 1}</span>
              {formMaterials.length > 1 && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveMaterial(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Eliminar material</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>

            {/* Material - Ocupa todo el ancho */}
            <div>
              <Label className="text-sm mb-1.5">Material</Label>
              <Select
                value={item.materialId}
                onValueChange={(value) =>
                  onUpdateMaterial(index, "materialId", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione material" />
                </SelectTrigger>
                <SelectContent>
                  {materials.map((mat) => (
                    <SelectItem key={mat.id} value={mat.id}>
                      {mat.name} ({mat.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Cantidad, Precio y Descuento - Grid de 3 columnas */}
            <div className="grid grid-cols-3 gap-3">
              {/* Cantidad */}
              <div>
                <Label className="text-sm mb-1.5">
                  Cantidad {material && `(${material.unit})`}
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  value={item.quantity || ""}
                  onChange={(e) =>
                    onUpdateMaterial(
                      index,
                      "quantity",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="0"
                  className="text-right"
                />
              </div>

              {/* Precio Unitario */}
              <div>
                <Label className="text-sm mb-1.5">Precio Unitario</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={item.unitPrice || ""}
                  onChange={(e) =>
                    onUpdateMaterial(
                      index,
                      "unitPrice",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="0.00"
                  className="text-right"
                />
              </div>

              {/* Descuento por Línea */}
              <div>
                <Label className="text-sm mb-1.5">Descuento (%)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={item.discountPercentage || ""}
                  onChange={(e) =>
                    onUpdateMaterial(
                      index,
                      "discountPercentage",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder="0"
                  className="text-right"
                />
              </div>
            </div>

            {/* Subtotal - Más compacto */}
            <div className="flex justify-end pt-2 border-t border-border/50">
              <div className="text-right">
                <Label className="text-xs text-muted-foreground">
                  Subtotal
                </Label>
                <p className="text-base font-bold">
                  {PricingService.formatCurrency(item.subtotal, currency)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
