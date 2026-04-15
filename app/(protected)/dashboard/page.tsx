import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { Dashboard } from "@/components/dashboard";
import { LoadingState } from "@/components/shared";
import { prefetchQueries } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { DashboardService } from "@/lib/services";
import { logger } from "@/lib/logger";

/**
 * Dashboard Page - Server Component con SSR/RSC
 *
 * Estrategia de performance:
 * 1. Pre-fetch de datos en el servidor
 * 2. Hidratación de React Query con datos iniciales
 * 3. Streaming progresivo con Suspense
 * 4. Cache con revalidación automática
 */

// Cache de 2 minutos para datos del dashboard
export const revalidate = 120;

/**
 * Función para obtener estadísticas del dashboard en el servidor
 */
async function getDashboardStats() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching dashboard data...");

        // Queries en paralelo para máxima performance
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
            .limit(100),
          supabase.from("ticket_items").select("*"),
        ]);

        // Verificar errores
        if (cashMovementsResult.error) throw cashMovementsResult.error;
        if (materialsResult.error) throw materialsResult.error;
        if (clientsResult.error) throw clientsResult.error;
        if (ticketsResult.error) throw ticketsResult.error;
        if (ticketItemsResult.error) throw ticketItemsResult.error;

        // Calcular estadísticas usando el servicio
        const stats = DashboardService.calculateDashboardStats({
          cashMovements: cashMovementsResult.data || [],
          materials: materialsResult.data || [],
          clients: clientsResult.data || [],
          tickets: ticketsResult.data || [],
          ticketItems: ticketItemsResult.data || [],
        });

        logger.info("✅ [SSR] Dashboard stats calculated successfully");
        return stats;
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching dashboard stats", { error });
        throw error;
      }
    },
    {
      tags: ["dashboard", "dashboard-stats"],
      revalidate: 120, // 2 minutos
    }
  );
}

/**
 * Función para obtener materiales con stock bajo en el servidor
 */
async function getLowStockMaterials() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        const { data, error } = await supabase
          .from("materials")
          .select("*")
          .eq("is_active", true);

        if (error) throw error;

        const lowStockMaterials = DashboardService.getLowStockMaterials(
          data || [],
          5
        );

        logger.info(
          `✅ [SSR] Found ${lowStockMaterials.length} materials with low stock`
        );
        return lowStockMaterials;
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching low stock materials", { error });
        throw error;
      }
    },
    {
      tags: ["materials", "low-stock"],
      revalidate: 300, // 5 minutos
    }
  );
}

export default async function DashboardPage() {
  // Pre-fetch de datos en paralelo en el servidor
  const queryClient = await prefetchQueries([
    {
      queryKey: queryKeys.dashboard.stats(),
      queryFn: getDashboardStats,
    },
    {
      queryKey: queryKeys.materials.lowStock(),
      queryFn: getLowStockMaterials,
    },
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<LoadingState message="Cargando panel..." />}>
        <Dashboard />
      </Suspense>
    </HydrationBoundary>
  );
}
