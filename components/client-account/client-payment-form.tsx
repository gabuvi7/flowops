"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ClientPaymentFormProps {
  clientId: string;
  onSubmit: (formData: FormData) => Promise<void>;
  isSubmitting: boolean;
}

export function ClientPaymentForm({
  clientId,
  onSubmit,
  isSubmitting,
}: ClientPaymentFormProps) {
  const [currency, setCurrency] = useState<"ARS" | "USD">("ARS");
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append("client_id", clientId);
    formData.append("currency", currency);

    try {
      await onSubmit(formData);
      // Resetear el formulario usando ref
      if (formRef.current) {
        formRef.current.reset();
      }
      setCurrency("ARS");
    } catch (error) {
      // El error ya se maneja en el mutation
      console.error("Error en pago manual:", error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Warning */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-sm">
          <strong>Importante:</strong> Use este formulario SOLO para adelantos o
          abonos a cuenta. Si el pago es para una boleta específica, use el
          botón "Marcar Pagada" en la sección de arriba.
        </AlertDescription>
      </Alert>

      <form ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Moneda */}
        <div className="space-y-2">
          <Label htmlFor="currency">Moneda *</Label>
          <Select
            value={currency}
            onValueChange={(value) => setCurrency(value as "ARS" | "USD")}
            disabled={isSubmitting}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ARS">ARS</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
            </SelectContent>
          </Select>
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
            placeholder="0.00"
            required
            disabled={isSubmitting}
          />
        </div>

        {/* Descripción */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="description">Descripción *</Label>
          <Input
            id="description"
            name="description"
            placeholder="Ej: Adelanto en efectivo"
            required
            disabled={isSubmitting}
          />
        </div>

        {/* Botón */}
        <div className="space-y-2 flex items-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Registrando...
              </>
            ) : (
              <>
                <DollarSign className="w-4 h-4 mr-2" />
                Registrar Pago
              </>
            )}
          </Button>
        </div>

        {/* Notas (full width) */}
        <div className="space-y-2 md:col-span-2 lg:col-span-5">
          <Label htmlFor="notes">Notas (opcional)</Label>
          <Textarea
            id="notes"
            name="notes"
            placeholder="Información adicional sobre el pago..."
            rows={2}
            disabled={isSubmitting}
          />
        </div>
      </form>
    </div>
  );
}
