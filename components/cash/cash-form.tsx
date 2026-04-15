"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { CashService } from "@/lib/services";
import { createCashMovementSchema } from "@/lib/validations/cash-movement.schema";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface CashFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: FormData) => Promise<void>;
  isPending: boolean;
  selectedCurrency: "ARS" | "USD";
  onCurrencyChange: (value: "ARS" | "USD") => void;
}

export function CashForm({
  open,
  onOpenChange,
  onSubmit,
  isPending,
  selectedCurrency,
  onCurrencyChange,
}: CashFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({}); // Limpiar errores previos

    const formData = new FormData(e.currentTarget);

    // Preparar datos para validación
    const data = {
      movement_type: formData.get("type") as "ingreso" | "egreso",
      category: formData.get("category") as string,
      currency: formData.get("currency") as "ARS" | "USD",
      amount: parseFloat(formData.get("amount") as string),
      description: formData.get("description") as string,
    };

    // Validar con Zod antes de enviar
    const validation = createCashMovementSchema.safeParse(data);

    if (!validation.success) {
      // Extraer errores y mostrarlos en el formulario
      const newErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        const field = err.path[0]?.toString();
        if (field) {
          newErrors[field] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    // Si la validación es exitosa, enviar
    await onSubmit(formData);
    setErrors({}); // Limpiar errores después del éxito
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setErrors({}); // Limpiar errores al cerrar
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo Movimiento de Caja</DialogTitle>
          <DialogDescription>
            Registre un ingreso o egreso de efectivo
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tipo de Movimiento */}
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Movimiento *</Label>
                <Select name="type" defaultValue="ingreso" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ingreso">
                      <div className="flex items-center">
                        <ArrowDownLeft className="w-4 h-4 mr-2 text-green-500" />
                        Ingreso
                      </div>
                    </SelectItem>
                    <SelectItem value="egreso">
                      <div className="flex items-center">
                        <ArrowUpRight className="w-4 h-4 mr-2 text-red-500" />
                        Egreso
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Moneda */}
              <div className="space-y-2">
                <Label htmlFor="currency">Moneda *</Label>
                <Select
                  name="currency"
                  defaultValue={selectedCurrency}
                  onValueChange={(value: "ARS" | "USD") =>
                    onCurrencyChange(value)
                  }
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Moneda" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ARS">Pesos (ARS)</SelectItem>
                    <SelectItem value="USD">Dólares (USD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Monto */}
            <div className="space-y-2">
              <Label htmlFor="amount">Monto *</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                className={errors.amount ? "border-red-500" : ""}
              />
              {errors.amount && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.amount}
                </p>
              )}
            </div>

            {/* Categoría */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría *</Label>
              <Select name="category" required>
                <SelectTrigger
                  className={errors.category ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Seleccione categoría" />
                </SelectTrigger>
                <SelectContent>
                  {CashService.CASH_CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.category}
                </p>
              )}
            </div>

            {/* Descripción */}
            <div className="space-y-2">
              <Label htmlFor="description">Descripción *</Label>
              <Textarea
                id="description"
                name="description"
                required
                placeholder="Detalle del movimiento..."
                rows={3}
                className={errors.description ? "border-red-500" : ""}
              />
              {errors.description ? (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.description}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Mínimo 5 caracteres
                </p>
              )}
            </div>

            {/* Botones */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar Movimiento"
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
