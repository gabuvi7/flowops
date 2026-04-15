"use client";

import { useState } from "react";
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
import { PricingService } from "@/lib/services";
import { ArrowUp, ArrowDown, FileText } from "lucide-react";
import { TicketDetailModal } from "./ticket-detail-modal";
import { usePermissions } from "@/hooks/use-permissions";
import type { ClientAccountMovement } from "@/types/database";

interface ClientAccountListProps {
  movements: ClientAccountMovement[];
}

export function ClientAccountList({ movements }: ClientAccountListProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { can } = usePermissions();

  const canManageTickets = can("update:tickets");

  const handleTicketClick = (ticketId: string | null) => {
    if (!ticketId) return;
    setSelectedTicketId(ticketId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTicketId(null);
  };

  if (movements.length === 0) {
    return (
      <div className="text-center py-12 border rounded-md">
        <p className="text-muted-foreground">
          No hay movimientos registrados para este cliente
        </p>
      </div>
    );
  }

  const getMovementIcon = (type: "debito" | "credito") => {
    return type === "debito" ? (
      <ArrowUp className="w-4 h-4 text-red-500" />
    ) : (
      <ArrowDown className="w-4 h-4 text-green-500" />
    );
  };

  const getMovementBadge = (type: "debito" | "credito") => {
    return type === "debito" ? (
      <Badge variant="destructive" className="text-xs">
        Débito
      </Badge>
    ) : (
      <Badge
        variant="default"
        className="text-xs bg-green-600 hover:bg-green-700"
      >
        Crédito
      </Badge>
    );
  };

  const getCurrencyBadge = (currency: "ARS" | "USD") => {
    return currency === "ARS" ? (
      <Badge
        variant="outline"
        className="text-xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800"
      >
        ARS
      </Badge>
    ) : (
      <Badge
        variant="outline"
        className="text-xs bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800"
      >
        USD
      </Badge>
    );
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Fecha</TableHead>
            <TableHead className="w-[100px]">Tipo</TableHead>
            <TableHead className="w-[80px]">Moneda</TableHead>
            <TableHead className="text-right">Monto</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead className="w-[120px]">N° Boleta</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {movements.map((movement) => (
            <TableRow key={movement.id}>
              {/* Fecha */}
              <TableCell className="text-sm">
                {new Date(movement.created_at).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </TableCell>

              {/* Tipo */}
              <TableCell>
                <div className="flex items-center gap-2">
                  {getMovementIcon(movement.movement_type)}
                  {getMovementBadge(movement.movement_type)}
                </div>
              </TableCell>

              {/* Moneda */}
              <TableCell>{getCurrencyBadge(movement.currency)}</TableCell>

              {/* Monto */}
              <TableCell className="text-right font-semibold">
                <span
                  className={
                    movement.movement_type === "debito"
                      ? "text-red-600 dark:text-red-400"
                      : "text-green-600 dark:text-green-400"
                  }
                >
                  {movement.movement_type === "debito" ? "+" : "-"}
                  {PricingService.formatCurrency(
                    movement.amount,
                    movement.currency
                  )}
                </span>
              </TableCell>

              {/* Balance */}
              <TableCell className="text-right font-medium">
                {PricingService.formatCurrency(
                  movement.balance_after,
                  movement.currency
                )}
              </TableCell>

              {/* Descripción */}
              <TableCell>
                <div>
                  <p className="text-sm">{movement.description}</p>
                  {movement.notes && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {movement.notes}
                    </p>
                  )}
                </div>
              </TableCell>

              {/* N° Boleta */}
              <TableCell>
                {movement.ticket_id ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTicketClick(movement.ticket_id)}
                    className="h-auto p-1 hover:bg-accent"
                  >
                    <div className="flex items-center gap-1 text-sm">
                      <FileText className="w-3 h-3 text-muted-foreground" />
                      <span className="font-mono text-primary hover:underline">
                        {(movement as any).ticket?.ticket_number ||
                          "Ver boleta"}
                      </span>
                    </div>
                  </Button>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Modal de Detalle de Boleta */}
      <TicketDetailModal
        ticketId={selectedTicketId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        canMarkAsPaid={canManageTickets}
      />
    </div>
  );
}
