"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlertTriangle, Loader2 } from "lucide-react";

interface CancelTicketDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  ticketNumber: string;
  ticketAmount: string;
  onConfirm: (reason: string) => void;
  isSubmitting: boolean;
}

export function CancelTicketDialog({
  isOpen,
  onOpenChange,
  ticketNumber,
  ticketAmount,
  onConfirm,
  isSubmitting,
}: CancelTicketDialogProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    // Validar motivo
    if (reason.trim().length < 10) {
      setError("El motivo debe tener al menos 10 caracteres");
      return;
    }

    if (reason.trim().length > 500) {
      setError("El motivo no puede exceder 500 caracteres");
      return;
    }

    setError(null);
    onConfirm(reason.trim());
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setReason("");
      setError(null);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <DialogTitle>Cancelar Boleta</DialogTitle>
          </div>
          <DialogDescription>
            Esta acción cancelará la boleta{" "}
            <span className="font-semibold">{ticketNumber}</span> por{" "}
            <span className="font-semibold">{ticketAmount}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Advertencia */}
          <div className="rounded-md bg-red-50 dark:bg-red-950/20 p-4 border border-red-200 dark:border-red-900">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-800 dark:text-red-200 space-y-2">
                <p className="font-semibold">Esto revertirá automáticamente:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Movimientos de cuenta corriente del cliente</li>
                  <li>Movimientos de caja registrados</li>
                  <li>Cambios en el stock de materiales</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Campo de motivo */}
          <div className="space-y-2">
            <Label htmlFor="reason">
              Motivo de cancelación <span className="text-red-600">*</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="Ejemplo: Error en la carga de datos, cliente devolvió mercadería, etc."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError(null);
              }}
              rows={4}
              disabled={isSubmitting}
              className={error ? "border-red-500" : ""}
            />
            <div className="flex justify-between items-center text-xs">
              <span className={error ? "text-red-600" : "text-muted-foreground"}>
                {error || "Mínimo 10 caracteres, máximo 500"}
              </span>
              <span
                className={
                  reason.length > 500
                    ? "text-red-600"
                    : "text-muted-foreground"
                }
              >
                {reason.length}/500
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancelar operación
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={isSubmitting || reason.trim().length < 10}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirmar Cancelación
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
