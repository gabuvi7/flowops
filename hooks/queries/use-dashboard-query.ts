/**
 * React Query Hook para Dashboard
 *
 * Centraliza todas las queries necesarias para el dashboard principal.
 */

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-client";
import { createClient } from "@/lib/supabase";
import { DashboardService } from "@/lib/services";
import { logger } from "@/lib/logger";
import { handleSupabaseError } from "@/lib/error-handler";

/**
 * Hook para obtener todas las estadísticas del dashboard
 *
 * Realiza múltiples queries en paralelo y calcula las estadísticas
 * usando el DashboardService.
 */
export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(),
    queryFn: async () => {
      const supabase = createClient();

      try {
        // Realizar todas las queries en paralelo
        const [
          cashMovementsResult,
          materialsResult,
          clientsResult,
          ticketsResult,
          ticketItemsResult,
        ] = await Promise.all([
          supabase
            .from("cash_movements")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase.from("materials").select("*").eq("is_active", true),
          supabase.from("clients").select("*"),
          supabase
            .from("tickets")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(100), // Últimas 100 boletas
          supabase.from("ticket_items").select("*"),
        ]);

        // Verificar errores
        if (cashMovementsResult.error) {
          throw cashMovementsResult.error;
        }
        if (materialsResult.error) {
          throw materialsResult.error;
        }
        if (clientsResult.error) {
          throw clientsResult.error;
        }
        if (ticketsResult.error) {
          throw ticketsResult.error;
        }
        if (ticketItemsResult.error) {
          throw ticketItemsResult.error;
        }

        // Calcular estadísticas usando el servicio
        const stats = DashboardService.calculateDashboardStats({
          cashMovements: cashMovementsResult.data,
          materials: materialsResult.data,
          clients: clientsResult.data,
          tickets: ticketsResult.data,
          ticketItems: ticketItemsResult.data,
        });

        logger.info("Dashboard stats calculated successfully");
        return stats;
      } catch (error: any) {
        logger.error("Error fetching dashboard stats", error);
        throw handleSupabaseError(error, "obtener estadísticas del panel");
      }
    },
    staleTime: 0, // Siempre considerar stale para datos financieros
    gcTime: 1000 * 60 * 5, // 5 minutos
    refetchOnMount: "always", // Siempre refetch al navegar al dashboard
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook para obtener solo materiales con stock bajo
 *
 * Query independiente para la sección de alertas.
 */
export function useLowStockMaterials() {
  return useQuery({
    queryKey: queryKeys.materials.lowStock(),
    queryFn: async () => {
      const supabase = createClient();

      try {
        const { data, error } = await supabase
          .from("materials")
          .select("*")
          .eq("is_active", true);

        if (error) throw error;

        // Usar el servicio para filtrar y ordenar
        const lowStockMaterials = DashboardService.getLowStockMaterials(
          data,
          5
        );

        logger.info(
          `Found ${lowStockMaterials.length} materials with low stock`
        );
        return lowStockMaterials;
      } catch (error: any) {
        logger.error("Error fetching low stock materials", error);
        throw handleSupabaseError(
          error,
          "obtener materiales con stock bajo"
        );
      }
    },
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
}

