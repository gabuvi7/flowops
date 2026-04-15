"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { handleSupabaseError } from "@/lib/error-handler";
import { logSupabaseError, logger } from "@/lib/logger";
import { useErrorHandler } from "@/hooks/use-error-handler";
import {
  revalidateCashCache,
  revalidateDashboardCache,
} from "@/app/actions/revalidate";
import type { Database } from "@/types/database";
import {
  createCashMovementSchema,
  type CreateCashMovementInput,
} from "@/lib/validations/cash-movement.schema";

type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"] & {
  ticket?: Database["public"]["Tables"]["tickets"]["Row"];
};

type CashMovementInsert =
  Database["public"]["Tables"]["cash_movements"]["Insert"];

/**
 * Hook para obtener todos los movimientos de caja
 * Límite: 1000 movimientos más recientes para optimizar performance
 */
export function useCashMovementsQuery(limit: number = 1000) {
  return useQuery({
    queryKey: [...queryKeys.cashMovements, limit],
    staleTime: 0,
    queryFn: async () => {
      const supabase = createClient();

      // Traer movimientos limitados
      const { data, error } = await supabase
        .from("cash_movements")
        .select(
          `
          *,
          ticket:tickets(ticket_number, ticket_type)
        `
        )
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) {
        logSupabaseError("fetchCashMovements", error);
        throw handleSupabaseError(error, "fetchCashMovements");
      }

      // Verificar si hay más movimientos (para mostrar aviso)
      const { count: totalCount, error: countError } = await supabase
        .from("cash_movements")
        .select("*", { count: "exact", head: true });

      if (countError) {
        logger.warn(
          "No se pudo obtener el conteo total de movimientos",
          countError
        );
      }

      logger.info("Movimientos de caja obtenidos", {
        retrieved: data.length,
        total: totalCount,
        hasMore: totalCount ? totalCount > limit : false,
      });

      return {
        movements: data as CashMovement[],
        totalCount: totalCount || data.length,
        hasMore: totalCount ? totalCount > limit : false,
      };
    },
  });
}

/**
 * Hook para obtener un movimiento de caja específico por ID
 */
export function useCashMovementQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.cashMovement(id),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("cash_movements")
        .select(
          `
          *,
          ticket:tickets(ticket_number, ticket_type)
        `
        )
        .eq("id", id)
        .single();

      if (error) {
        logSupabaseError("fetchCashMovement", error, { movementId: id });
        throw handleSupabaseError(error, "fetchCashMovement");
      }

      return data as CashMovement;
    },
    enabled: !!id,
  });
}

/**
 * Hook para obtener el balance de caja
 */
export function useCashBalanceQuery(currency: "ARS" | "USD") {
  return useQuery({
    queryKey: queryKeys.cashBalance(currency),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("cash_movements")
        .select("movement_type, amount")
        .eq("currency", currency);

      if (error) {
        logSupabaseError("fetchCashBalance", error, { currency });
        throw handleSupabaseError(error, "fetchCashBalance");
      }

      const balance =
        data?.reduce((total, movement) => {
          return movement.movement_type === "ingreso"
            ? total + movement.amount
            : total - movement.amount;
        }, 0) || 0;

      return balance;
    },
    staleTime: 30 * 1000, // Balance se considera stale más rápido (30s)
  });
}

/**
 * Hook para obtener movimientos por período
 */
export function useCashMovementsByPeriodQuery(
  startDate: string,
  endDate: string
) {
  return useQuery({
    queryKey: queryKeys.cashMovementsByPeriod(startDate, endDate),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("cash_movements")
        .select(
          `
          *,
          ticket:tickets(ticket_number, ticket_type)
        `
        )
        .gte("created_at", startDate)
        .lte("created_at", endDate)
        .order("created_at", { ascending: false });

      if (error) {
        logSupabaseError("fetchCashMovementsByPeriod", error, {
          startDate,
          endDate,
        });
        throw handleSupabaseError(error, "fetchCashMovementsByPeriod");
      }

      return data as CashMovement[];
    },
    enabled: !!startDate && !!endDate,
  });
}

/**
 * Hook para obtener estadísticas de caja
 */
export function useCashStatsQuery(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: queryKeys.cashStats(startDate, endDate),
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from("cash_movements")
        .select("movement_type, amount, currency, category");

      if (startDate) query = query.gte("created_at", startDate);
      if (endDate) query = query.lte("created_at", endDate);

      const { data, error } = await query;

      if (error) {
        logSupabaseError("fetchCashStats", error, { startDate, endDate });
        throw handleSupabaseError(error, "fetchCashStats");
      }

      const stats = {
        totalIngresos:
          data?.filter((m) => m.movement_type === "ingreso").length || 0,
        totalEgresos:
          data?.filter((m) => m.movement_type === "egreso").length || 0,
        totalIngresosARS:
          data
            ?.filter(
              (m) => m.movement_type === "ingreso" && m.currency === "ARS"
            )
            .reduce((sum, m) => sum + m.amount, 0) || 0,
        totalEgresosARS:
          data
            ?.filter(
              (m) => m.movement_type === "egreso" && m.currency === "ARS"
            )
            .reduce((sum, m) => sum + m.amount, 0) || 0,
        totalIngresosUSD:
          data
            ?.filter(
              (m) => m.movement_type === "ingreso" && m.currency === "USD"
            )
            .reduce((sum, m) => sum + m.amount, 0) || 0,
        totalEgresosUSD:
          data
            ?.filter(
              (m) => m.movement_type === "egreso" && m.currency === "USD"
            )
            .reduce((sum, m) => sum + m.amount, 0) || 0,
        balanceARS:
          data
            ?.filter((m) => m.currency === "ARS")
            .reduce(
              (sum, m) =>
                sum + (m.movement_type === "ingreso" ? m.amount : -m.amount),
              0
            ) || 0,
        balanceUSD:
          data
            ?.filter((m) => m.currency === "USD")
            .reduce(
              (sum, m) =>
                sum + (m.movement_type === "ingreso" ? m.amount : -m.amount),
              0
            ) || 0,
      };

      return stats;
    },
    staleTime: 2 * 60 * 1000, // Stats se consideran stale más rápido (2 min)
  });
}

/**
 * Hook para crear un nuevo movimiento de caja
 * Incluye validación automática con Zod
 */
export function useCreateCashMovementMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (
      movementData: CreateCashMovementInput | CashMovementInsert
    ) => {
      // Validar datos con Zod antes de enviar a BD
      const validatedData = createCashMovementSchema.parse(movementData);

      logger.info("Movimiento de caja validado correctamente", {
        type: validatedData.movement_type,
        currency: validatedData.currency,
        amount: validatedData.amount,
      });

      const supabase = createClient();
      const { data, error } = await supabase
        .from("cash_movements")
        .insert([validatedData as CashMovementInsert])
        .select()
        .single();

      if (error) {
        logSupabaseError("createCashMovement", error, {
          movementData: validatedData,
        });
        throw handleSupabaseError(error, "createCashMovement");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cashMovements });
      queryClient.invalidateQueries({
        queryKey: queryKeys.cashBalance(data.currency),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashStats() });

      revalidateCashCache();
      revalidateDashboardCache();

      const tipo = data.movement_type === "ingreso" ? "Ingreso" : "Egreso";
      const moneda = data.currency === "ARS" ? "$" : "US$";
      showSuccess(
        `${tipo} de ${moneda}${data.amount.toLocaleString()} registrado exitosamente`
      );
    },
    onError: (error) => {
      handleError(error, "Error al registrar movimiento de caja");
    },
  });
}
