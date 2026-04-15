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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Edit, Pencil, Trash2, Star } from "lucide-react";
import Link from "next/link";
import { PricingService } from "@/lib/services";
import { getClientDisplayName } from "@/lib/utils";
import { TicketDetailModal } from "@/components/client-account/ticket-detail-modal";

interface Ticket {
  id: string;
  ticket_number: string;
  ticket_type: "ingreso" | "egreso";
  client_id: string | null;
  client?: {
    id: string;
    person_type: "particular" | "persona_fisica" | "persona_juridica";
    first_name?: string | null;
    last_name?: string | null;
    business_name?: string | null;
  } | null;
  currency: "ARS" | "USD";
  total_amount: number;
  commission_amount?: number;
  status: "pendiente" | "pagada" | "cancelada";
  created_at: string;
  notes?: string | null;
}

interface TicketListProps {
  tickets: Ticket[];
  canEdit: boolean;
  canDelete: boolean;
  canViewFinancials: boolean;
  onStatusChange: (
    ticketId: string,
    newStatus: "pendiente" | "pagada" | "cancelada"
  ) => void;
  onCancelRequest: (ticketId: string) => void;
  onEditRequest: (ticketId: string) => void;
}

export function TicketList({
  tickets,
  canEdit,
  canDelete,
  canViewFinancials,
  onStatusChange,
  onCancelRequest,
  onEditRequest,
}: TicketListProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "pagada":
        return "bg-green-600 hover:bg-green-700 text-white border-green-700 dark:bg-green-500 dark:hover:bg-green-600 dark:border-green-600";
      case "pendiente":
        return "bg-amber-500 hover:bg-amber-600 text-white border-amber-600 dark:bg-amber-400 dark:hover:bg-amber-500 dark:text-amber-950 dark:border-amber-500";
      case "cancelada":
        return "bg-red-600 hover:bg-red-700 text-white border-red-700 dark:bg-red-500 dark:hover:bg-red-600 dark:border-red-600";
      default:
        return "bg-gray-500 hover:bg-gray-600 text-white";
    }
  };

  const getTypeBadgeClass = (type: string) => {
    return type === "ingreso"
      ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 dark:border-blue-600"
      : "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 dark:border-emerald-600";
  };

  const getTypeLabel = (type: string) => {
    return type === "ingreso" ? "Compra" : "Venta";
  };

  if (tickets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No se encontraron boletas con los filtros seleccionados
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>N° Boleta</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Cliente</TableHead>
            {canViewFinancials && <TableHead>Monto</TableHead>}
            <TableHead>Estado</TableHead>
            <TableHead>Fecha</TableHead>
            {(canEdit || canDelete) && <TableHead>Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow key={ticket.id}>
              <TableCell className="font-medium">
                <button
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className="font-mono text-primary hover:underline cursor-pointer"
                >
                  {ticket.ticket_number}
                </button>
              </TableCell>
              <TableCell>
                <Badge className={getTypeBadgeClass(ticket.ticket_type)}>
                  {getTypeLabel(ticket.ticket_type)}
                </Badge>
              </TableCell>
              <TableCell>
                {ticket.client && ticket.client_id ? (
                  <Link
                    href={`/clients/${ticket.client_id}/account`}
                    className="hover:underline hover:text-primary transition-colors"
                  >
                    {getClientDisplayName(ticket.client)}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">
                    {getClientDisplayName(ticket.client)}
                  </span>
                )}
              </TableCell>
              {canViewFinancials && (
                <TableCell>
                  <div className="font-semibold">
                    {PricingService.formatCurrency(
                      ticket.total_amount,
                      ticket.currency
                    )}
                  </div>
                  {ticket.commission_amount != null && ticket.commission_amount > 0 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1 text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">
                            <Star className="w-3 h-3" />
                            <span>
                              Com. {PricingService.formatCurrency(ticket.commission_amount, ticket.currency)}
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Comisión generada por esta boleta</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </TableCell>
              )}
              <TableCell>
                <Badge className={getStatusBadgeClass(ticket.status)}>
                  {ticket.status}
                </Badge>
              </TableCell>
              <TableCell>
                {new Date(ticket.created_at).toLocaleDateString()}
              </TableCell>
              {(canEdit || canDelete) && (
                <TableCell>
                  <TooltipProvider>
                    <div className="flex items-center gap-2">
                      {canEdit && ticket.status === "pendiente" && (
                        <>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onEditRequest(ticket.id)}
                              >
                                <Pencil className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Editar contenido de la boleta</p>
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  onStatusChange(ticket.id, "pagada")
                                }
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Marcar Pagada
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Marcar boleta como pagada</p>
                            </TooltipContent>
                          </Tooltip>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onCancelRequest(ticket.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Cancelar
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Cancelar boleta</p>
                            </TooltipContent>
                          </Tooltip>
                        </>
                      )}
                      {canDelete && ticket.status === "pagada" && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onCancelRequest(ticket.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Cancelar
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Cancelar boleta pagada</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </TooltipProvider>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TicketDetailModal
        ticketId={selectedTicketId}
        isOpen={!!selectedTicketId}
        onClose={() => setSelectedTicketId(null)}
      />
    </div>
  );
}
