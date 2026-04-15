"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PricingService } from "@/lib/services";
import { usePermissions } from "@/hooks/use-permissions";
import {
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TicketDetailModal } from "@/components/client-account/ticket-detail-modal";

interface Transaction {
  id: string;
  ticketNumber: string;
  type: string;
  client: string;
  clientId: string;
  material: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const { can } = usePermissions();
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTransactionClick = (transactionId: string) => {
    setSelectedTicketId(transactionId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTicketId(null);
  };

  const formatRelativeDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return "Ahora";
    if (diffMin < 60) return `Hace ${diffMin} min`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays === 1) return "Ayer";
    return date.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
    });
  };

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Transacciones Recientes</CardTitle>
          <CardDescription>Últimas operaciones registradas</CardDescription>
        </div>
        <Link href="/tickets">
          <Button variant="outline" size="sm" className="text-xs h-8">
            Ver todas
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions && transactions.length > 0 ? (
            transactions.map((transaction) => (
              <div
                key={transaction.id}
                onClick={() => handleTransactionClick(transaction.id)}
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
              >
                {/* Icono de tipo */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    transaction.type === "Venta"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                      : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400"
                  }`}
                >
                  {transaction.type === "Venta" ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownLeft className="w-4 h-4" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">
                      {transaction.type} - {transaction.material}
                    </p>
                    {transaction.status === "pagada" ? (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Link
                      href={`/clients/${transaction.clientId}/account`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs text-muted-foreground truncate hover:text-primary hover:underline"
                    >
                      {transaction.client}
                    </Link>
                    <span className="text-xs text-muted-foreground">·</span>
                    <p className="text-xs text-muted-foreground shrink-0">
                      {formatRelativeDate(transaction.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Monto y badge */}
                {can("view:tickets:financials") ? (
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        transaction.type === "Venta"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-blue-700 dark:text-blue-400"
                      }`}
                    >
                      {transaction.type === "Venta" ? "+" : "-"}
                      {PricingService.formatCurrency(
                        transaction.amount,
                        transaction.currency as "ARS" | "USD"
                      )}
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-[10px] mt-0.5 ${
                        transaction.type === "Venta"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                          : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-400"
                      }`}
                    >
                      {transaction.type}
                    </Badge>
                  </div>
                ) : (
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      transaction.type === "Venta"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {transaction.type}
                  </Badge>
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No hay transacciones recientes
            </p>
          )}
        </div>
      </CardContent>

      {/* Modal de detalle de boleta */}
      <TicketDetailModal
        ticketId={selectedTicketId}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </Card>
  );
}
