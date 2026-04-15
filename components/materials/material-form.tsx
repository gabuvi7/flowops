"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  requiredNumberFromFormData,
  safeValidateMaterial,
} from "@/lib/validations/material.schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Loader2 } from "lucide-react";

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
}

interface MaterialFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingMaterial: Material | null;
  categories: string[];
  onSubmit: (formData: FormData) => void;
  isSubmitting: boolean;
}

type MaterialFormFieldKey =
  | "name"
  | "category"
  | "unit"
  | "currentStock"
  | "minStock"
  | "avgPurchasePriceARS"
  | "avgPurchasePriceUSD"
  | "currentSalePriceARS"
  | "currentSalePriceUSD"
  | "margin_percentage";

function materialPayloadFromFormData(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim(),
    unit: formData.get("unit") as "kg" | "ton" | "unidad" | "metro",
    current_stock: requiredNumberFromFormData(formData, "currentStock"),
    min_stock: requiredNumberFromFormData(formData, "minStock"),
    avg_purchase_price_ars: Number(formData.get("avgPurchasePriceARS")),
    avg_purchase_price_usd: Number(formData.get("avgPurchasePriceUSD")),
    current_sale_price_ars: Number(formData.get("currentSalePriceARS")),
    current_sale_price_usd: Number(formData.get("currentSalePriceUSD")),
    margin_percentage: 0,
    is_active: true,
  };
}

function mapZodFieldErrorsToForm(
  fieldErrors: Record<string, string[] | undefined>
): Partial<Record<MaterialFormFieldKey, string>> {
  const schemaToForm: Record<string, MaterialFormFieldKey> = {
    name: "name",
    category: "category",
    unit: "unit",
    current_stock: "currentStock",
    min_stock: "minStock",
    avg_purchase_price_ars: "avgPurchasePriceARS",
    avg_purchase_price_usd: "avgPurchasePriceUSD",
    current_sale_price_ars: "currentSalePriceARS",
    current_sale_price_usd: "currentSalePriceUSD",
    margin_percentage: "margin_percentage",
  };
  const out: Partial<Record<MaterialFormFieldKey, string>> = {};
  for (const [key, msgs] of Object.entries(fieldErrors)) {
    const first = msgs?.[0];
    if (!first) continue;
    const formKey = schemaToForm[key];
    if (formKey) out[formKey] = first;
  }
  return out;
}

export function MaterialForm({
  isOpen,
  onOpenChange,
  editingMaterial,
  categories,
  onSubmit,
  isSubmitting,
}: MaterialFormProps) {
  const [unit, setUnit] = useState<string>(editingMaterial?.unit || "kg");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<MaterialFormFieldKey, string>>
  >({});

  useEffect(() => {
    if (isOpen) {
      setUnit(editingMaterial?.unit || "kg");
      setFieldErrors({});
    }
  }, [isOpen, editingMaterial]);

  const clearFieldError = (key: MaterialFormFieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = materialPayloadFromFormData(formData);
    const result = safeValidateMaterial(payload);
    if (!result.success) {
      setFieldErrors(mapZodFieldErrorsToForm(result.error.flatten().fieldErrors));
      return;
    }
    setFieldErrors({});
    onSubmit(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Material
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingMaterial ? "Editar Material" : "Nuevo Material"}
          </DialogTitle>
          <DialogDescription>
            {editingMaterial
              ? "Modifique los datos del material"
              : "Complete los datos del nuevo material"}
          </DialogDescription>
        </DialogHeader>

        <form
          key={editingMaterial?.id ?? "new"}
          noValidate
          onSubmit={handleSubmit}
          className="space-y-3"
        >
          <input type="hidden" name="unit" value={unit} />
          {/* Nombre y Categoría */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="name" className="text-sm mb-1.5">
                Nombre del Material *
              </Label>
              <Input
                id="name"
                name="name"
                defaultValue={editingMaterial?.name || ""}
                className={cn(fieldErrors.name && "border-destructive")}
                onChange={() => clearFieldError("name")}
                aria-invalid={!!fieldErrors.name}
              />
              {fieldErrors.name && (
                <p className="text-sm text-destructive mt-1">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <Label htmlFor="category" className="text-sm mb-1.5">
                Categoría *
              </Label>
              <Input
                id="category"
                name="category"
                defaultValue={editingMaterial?.category || ""}
                list="categories"
                className={cn(fieldErrors.category && "border-destructive")}
                onChange={() => clearFieldError("category")}
                aria-invalid={!!fieldErrors.category}
              />
              {fieldErrors.category && (
                <p className="text-sm text-destructive mt-1">
                  {fieldErrors.category}
                </p>
              )}
              <datalist id="categories">
                {categories.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Unidad y Stock Actual */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="unit" className="text-sm mb-1.5">
                Unidad de Medida *
              </Label>
              <Select
                value={unit}
                onValueChange={(v) => {
                  setUnit(v);
                  clearFieldError("unit");
                }}
              >
                <SelectTrigger
                  id="unit"
                  className={cn(fieldErrors.unit && "border-destructive")}
                  aria-invalid={!!fieldErrors.unit}
                >
                  <SelectValue placeholder="Seleccione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kg">Kilogramos (kg)</SelectItem>
                  <SelectItem value="ton">Toneladas (ton)</SelectItem>
                  <SelectItem value="unidad">Unidades (un)</SelectItem>
                  <SelectItem value="metro">Metros (m)</SelectItem>
                </SelectContent>
              </Select>
              {fieldErrors.unit && (
                <p className="text-sm text-destructive mt-1">{fieldErrors.unit}</p>
              )}
            </div>

            <div>
              <Label htmlFor="currentStock" className="text-sm mb-1.5">
                Stock Actual *
              </Label>
              <Input
                id="currentStock"
                name="currentStock"
                type="number"
                step="0.01"
                min="0"
                defaultValue={
                  editingMaterial != null ? editingMaterial.current_stock : ""
                }
                className={cn(
                  "text-right",
                  fieldErrors.currentStock && "border-destructive"
                )}
                onChange={() => clearFieldError("currentStock")}
                aria-invalid={!!fieldErrors.currentStock}
              />
              {fieldErrors.currentStock && (
                <p className="text-sm text-destructive mt-1">
                  {fieldErrors.currentStock}
                </p>
              )}
            </div>
          </div>

          {/* Stock Mínimo */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="minStock" className="text-sm mb-1.5">
                Stock Mínimo *
              </Label>
              <Input
                id="minStock"
                name="minStock"
                type="number"
                step="0.01"
                min="0"
                defaultValue={
                  editingMaterial != null ? editingMaterial.min_stock : ""
                }
                className={cn(
                  "text-right",
                  fieldErrors.minStock && "border-destructive"
                )}
                onChange={() => clearFieldError("minStock")}
                aria-invalid={!!fieldErrors.minStock}
              />
              {fieldErrors.minStock && (
                <p className="text-sm text-destructive mt-1">
                  {fieldErrors.minStock}
                </p>
              )}
            </div>
          </div>

          {/* Precios de Compra */}
          <div>
            <Label className="text-sm mb-2">Precios de Compra Promedio</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="avgPurchasePriceARS" className="text-sm mb-1.5">
                  ARS ($)
                </Label>
                <Input
                  id="avgPurchasePriceARS"
                  name="avgPurchasePriceARS"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingMaterial?.avg_purchase_price_ars || 0}
                  className={cn(
                    "text-right",
                    fieldErrors.avgPurchasePriceARS && "border-destructive"
                  )}
                  onChange={() => clearFieldError("avgPurchasePriceARS")}
                  aria-invalid={!!fieldErrors.avgPurchasePriceARS}
                />
                {fieldErrors.avgPurchasePriceARS && (
                  <p className="text-sm text-destructive mt-1">
                    {fieldErrors.avgPurchasePriceARS}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="avgPurchasePriceUSD" className="text-sm mb-1.5">
                  USD (US$)
                </Label>
                <Input
                  id="avgPurchasePriceUSD"
                  name="avgPurchasePriceUSD"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingMaterial?.avg_purchase_price_usd || 0}
                  className={cn(
                    "text-right",
                    fieldErrors.avgPurchasePriceUSD && "border-destructive"
                  )}
                  onChange={() => clearFieldError("avgPurchasePriceUSD")}
                  aria-invalid={!!fieldErrors.avgPurchasePriceUSD}
                />
                {fieldErrors.avgPurchasePriceUSD && (
                  <p className="text-sm text-destructive mt-1">
                    {fieldErrors.avgPurchasePriceUSD}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Precios de Venta */}
          <div>
            <Label className="text-sm mb-2">Precios de Venta Actuales</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="currentSalePriceARS" className="text-sm mb-1.5">
                  ARS ($)
                </Label>
                <Input
                  id="currentSalePriceARS"
                  name="currentSalePriceARS"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingMaterial?.current_sale_price_ars || 0}
                  className={cn(
                    "text-right",
                    fieldErrors.currentSalePriceARS && "border-destructive"
                  )}
                  onChange={() => clearFieldError("currentSalePriceARS")}
                  aria-invalid={!!fieldErrors.currentSalePriceARS}
                />
                {fieldErrors.currentSalePriceARS && (
                  <p className="text-sm text-destructive mt-1">
                    {fieldErrors.currentSalePriceARS}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="currentSalePriceUSD" className="text-sm mb-1.5">
                  USD (US$)
                </Label>
                <Input
                  id="currentSalePriceUSD"
                  name="currentSalePriceUSD"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingMaterial?.current_sale_price_usd || 0}
                  className={cn(
                    "text-right",
                    fieldErrors.currentSalePriceUSD && "border-destructive"
                  )}
                  onChange={() => clearFieldError("currentSalePriceUSD")}
                  aria-invalid={!!fieldErrors.currentSalePriceUSD}
                />
                {fieldErrors.currentSalePriceUSD && (
                  <p className="text-sm text-destructive mt-1">
                    {fieldErrors.currentSalePriceUSD}
                  </p>
                )}
              </div>
            </div>
          </div>

          {fieldErrors.margin_percentage && (
            <p className="text-sm text-destructive">{fieldErrors.margin_percentage}</p>
          )}

          {/* Botones */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {editingMaterial ? "Actualizando..." : "Creando..."}
                </>
              ) : editingMaterial ? (
                "Actualizar Material"
              ) : (
                "Crear Material"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
