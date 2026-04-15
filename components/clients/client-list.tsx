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
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Edit, Trash2, Star, FileText } from "lucide-react";
import Link from "next/link";
import { PricingService } from "@/lib/services";
import type { Database } from "@/types/database";
import { getClientDisplayName } from "@/lib/utils";

type Client = Database["public"]["Tables"]["clients"]["Row"];

interface ClientListProps {
  clients: Client[];
  canEdit: boolean;
  canDelete: boolean;
  canViewFinancials: boolean;
  onEdit: (client: Client) => void;
  onDelete: (clientId: string) => void;
  onReactivate?: (clientId: string) => void;
}

export function ClientList({
  clients,
  canEdit,
  canDelete,
  canViewFinancials,
  onEdit,
  onDelete,
  onReactivate,
}: ClientListProps) {
  if (clients.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No se encontraron clientes con los filtros seleccionados
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Cliente</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Documento</TableHead>
            <TableHead>Contacto</TableHead>
            {canViewFinancials && (
              <>
                <TableHead className="text-right">Saldo ARS</TableHead>
                <TableHead className="text-right">Saldo USD</TableHead>
              </>
            )}
            {(canEdit || canDelete) && <TableHead>Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow
              key={client.id}
              className={!client.is_active ? "opacity-60 bg-red-50" : ""}
            >
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  {/* Nombre clickeable para clientes con cuenta corriente */}
                  {client.client_type === "empresa" && canViewFinancials ? (
                    <Link
                      href={`/clients/${client.id}/account`}
                      className="hover:underline hover:text-primary transition-colors"
                    >
                      {getClientDisplayName(client)}
                    </Link>
                  ) : (
                    <span>{getClientDisplayName(client)}</span>
                  )}
                  {!client.is_active && (
                    <Badge variant="destructive" className="text-xs">
                      Eliminado
                    </Badge>
                  )}
                  {client.is_special && (
                    <Badge variant="secondary" className="gap-1">
                      <Star className="w-3 h-3" />
                      {client.commission_rate}%
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {(() => {
                  if (client.person_type === "particular") {
                    return <Badge variant="outline">Particular</Badge>;
                  }

                  const isPersonaJuridica =
                    client.person_type === "persona_juridica";

                  return (
                    <Badge
                      variant={isPersonaJuridica ? "default" : "secondary"}
                      className={
                        isPersonaJuridica
                          ? "bg-orange-100 text-orange-800"
                          : "bg-blue-100 text-blue-800"
                      }
                    >
                      {isPersonaJuridica
                        ? "🏢 Persona Jurídica"
                        : "👤 Persona Física"}
                    </Badge>
                  );
                })()}
              </TableCell>
              <TableCell>
                {client.document_type && client.document_number
                  ? `${client.document_type} ${client.document_number}`
                  : "-"}
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {client.phone && <div>{client.phone}</div>}
                  {client.email && (
                    <div className="text-muted-foreground">{client.email}</div>
                  )}
                  {!client.phone && !client.email && "-"}
                </div>
              </TableCell>
              {canViewFinancials && (
                <>
                  <TableCell className="text-right">
                    {client.current_account_balance_ars === 0 ? (
                      <span className="text-muted-foreground">$0,00</span>
                    ) : (
                      <span
                        className={`font-medium ${
                          client.current_account_balance_ars > 0
                            ? "text-red-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {PricingService.formatCurrency(
                          client.current_account_balance_ars,
                          "ARS"
                        )}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {client.current_account_balance_usd === 0 ? (
                      <span className="text-muted-foreground">U$S 0,00</span>
                    ) : (
                      <span
                        className={`font-medium ${
                          client.current_account_balance_usd > 0
                            ? "text-red-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {PricingService.formatCurrency(
                          client.current_account_balance_usd,
                          "USD"
                        )}
                      </span>
                    )}
                  </TableCell>
                </>
              )}
              {(canEdit || canDelete) && (
                <TableCell>
                  <TooltipPrimitive.Provider delayDuration={0}>
                    <div className="flex items-center gap-2">
                      {/* Ver Cuenta Corriente - Solo para No Particulares */}
                      {client.client_type === "empresa" &&
                        canViewFinancials && (
                          <TooltipPrimitive.Root>
                            <TooltipPrimitive.Trigger asChild>
                              <Link href={`/clients/${client.id}/account`}>
                                <Button variant="ghost" size="sm">
                                  <FileText className="w-4 h-4" />
                                </Button>
                              </Link>
                            </TooltipPrimitive.Trigger>
                            <TooltipPrimitive.Portal>
                              <TooltipPrimitive.Content
                                className="z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95"
                                sideOffset={5}
                              >
                                Ver cuenta corriente
                              </TooltipPrimitive.Content>
                            </TooltipPrimitive.Portal>
                          </TooltipPrimitive.Root>
                        )}
                      {canEdit && (
                        <TooltipPrimitive.Root>
                          <TooltipPrimitive.Trigger asChild>
                            <button
                              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-2"
                              onClick={() => onEdit(client)}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </TooltipPrimitive.Trigger>
                          <TooltipPrimitive.Portal>
                            <TooltipPrimitive.Content
                              className="z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95"
                              sideOffset={5}
                            >
                              Editar cliente
                            </TooltipPrimitive.Content>
                          </TooltipPrimitive.Portal>
                        </TooltipPrimitive.Root>
                      )}
                      {canDelete && !client.is_active && onReactivate && (
                        <TooltipPrimitive.Root>
                          <TooltipPrimitive.Trigger asChild>
                            <button
                              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent h-9 px-2 text-green-600 hover:text-green-700"
                              onClick={() => onReactivate(client.id)}
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                          </TooltipPrimitive.Trigger>
                          <TooltipPrimitive.Portal>
                            <TooltipPrimitive.Content
                              className="z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95"
                              sideOffset={5}
                            >
                              Reactivar cliente
                            </TooltipPrimitive.Content>
                          </TooltipPrimitive.Portal>
                        </TooltipPrimitive.Root>
                      )}
                      {canDelete && client.is_active && (
                        <TooltipPrimitive.Root>
                          <TooltipPrimitive.Trigger asChild>
                            <button
                              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground h-9 px-2"
                              onClick={() => onDelete(client.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </TooltipPrimitive.Trigger>
                          <TooltipPrimitive.Portal>
                            <TooltipPrimitive.Content
                              className="z-50 overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95"
                              sideOffset={5}
                            >
                              Eliminar cliente
                            </TooltipPrimitive.Content>
                          </TooltipPrimitive.Portal>
                        </TooltipPrimitive.Root>
                      )}
                    </div>
                  </TooltipPrimitive.Provider>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
