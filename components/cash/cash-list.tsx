"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { CashService, PricingService } from "@/lib/services";
import type { CashMovement } from "@/types/database";
import { EmptyState, Pagination } from "@/components/shared";

interface CashListProps {
  movements: CashMovement[];
}

// Tipo para movimiento con balance acumulado
interface MovementWithBalance extends CashMovement {
  runningBalance: number;
}

export function CashList({ movements }: CashListProps) {
  // Estado de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Calcular balance acumulado por moneda
  const movementsWithBalance = useMemo(() => {
    // Separar por moneda
    const movementsByARS = movements.filter((m) => m.currency === "ARS");
    const movementsByUSD = movements.filter((m) => m.currency === "USD");

    // Calcular balance acumulado para cada moneda (desde el más antiguo al más reciente)
    const calculateRunningBalance = (movements: CashMovement[]) => {
      const sorted = [...movements].sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

      let balance = 0;
      return sorted.map((movement) => {
        const change = CashService.calculateBalanceChange(
          movement.movement_type as any,
          movement.amount
        );
        balance += change;

        return {
          ...movement,
          runningBalance: balance,
        } as MovementWithBalance;
      });
    };

    const arsWithBalance = calculateRunningBalance(movementsByARS);
    const usdWithBalance = calculateRunningBalance(movementsByUSD);

    // Combinar y ordenar por fecha (más reciente primero)
    return [...arsWithBalance, ...usdWithBalance].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [movements]);

  // Calcular paginación
  const totalPages = Math.ceil(movementsWithBalance.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMovements = movementsWithBalance.slice(startIndex, endIndex);

  // Resetear a página 1 si cambia itemsPerPage
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  // Resetear a página 1 si cambian los movimientos
  useMemo(() => {
    setCurrentPage(1);
  }, [movements.length]);

  if (movements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Movimientos Recientes (0)</CardTitle>
          <CardDescription>
            Historial de movimientos de efectivo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="No hay movimientos que mostrar"
            message="Registre un nuevo movimiento para comenzar"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Movimientos Recientes ({movements.length})</CardTitle>
        <CardDescription>Historial de movimientos de efectivo</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead className="text-right">Monto</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedMovements.map((movement) => (
              <TableRow key={movement.id}>
                {/* Fecha */}
                <TableCell>
                  <p className="text-sm">
                    {new Date(movement.created_at).toLocaleDateString("es-AR")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(movement.created_at).toLocaleTimeString("es-AR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </TableCell>

                {/* Tipo */}
                <TableCell>
                  <Badge
                    className={CashService.getMovementTypeBadgeColor(
                      movement.movement_type as "ingreso" | "egreso"
                    )}
                  >
                    {movement.movement_type === "ingreso" && (
                      <ArrowDownLeft className="w-3 h-3 mr-1" />
                    )}
                    {movement.movement_type === "egreso" && (
                      <ArrowUpRight className="w-3 h-3 mr-1" />
                    )}
                    {CashService.formatMovementType(
                      movement.movement_type as any
                    ).replace(/[📥📤🔄]/g, "")}
                  </Badge>
                </TableCell>

                {/* Descripción */}
                <TableCell>
                  <p className="font-medium">{movement.description}</p>
                </TableCell>

                {/* Categoría */}
                <TableCell>
                  <Badge variant="outline">{movement.category}</Badge>
                </TableCell>

                {/* Monto */}
                <TableCell className="text-right">
                  <p
                    className={`font-bold ${
                      movement.movement_type === "ingreso"
                        ? "text-green-600"
                        : movement.movement_type === "egreso"
                        ? "text-red-600"
                        : ""
                    }`}
                  >
                    {movement.movement_type === "ingreso" && "+"}
                    {movement.movement_type === "egreso" && "-"}
                    {PricingService.formatCurrency(
                      movement.amount,
                      movement.currency
                    )}
                  </p>
                  <Badge
                    variant="outline"
                    className={`text-xs mt-1 ${
                      movement.currency === "ARS"
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-green-50 text-green-700 border-green-200"
                    }`}
                  >
                    {movement.currency}
                  </Badge>
                </TableCell>

                {/* Balance Acumulado */}
                <TableCell className="text-right">
                  <p
                    className={`font-bold ${
                      movement.currency === "ARS"
                        ? "text-blue-600"
                        : "text-green-600"
                    }`}
                  >
                    {PricingService.formatCurrency(
                      movement.runningBalance,
                      movement.currency
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {movement.runningBalance >= 0
                      ? "Saldo positivo"
                      : "Saldo negativo"}
                  </p>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Paginación */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={movementsWithBalance.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          itemLabel="movimientos"
        />
      </CardContent>
    </Card>
  );
}
