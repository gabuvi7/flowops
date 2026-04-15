import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { ReportManagement } from "@/components/reports";
import { LoadingState } from "@/components/shared";
import { prefetchQueries } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";

/**
 * Reports Page - Server Component con SSR/RSC
 *
 * Pre-fetch de todos los datos necesarios para reportes en paralelo
 */

// Cache de 3 minutos para reportes
export const revalidate = 180;

/**
 * Obtener tickets en el servidor
 */
async function getTickets() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching tickets for reports...");

        const { data, error } = await supabase
          .from("tickets")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} tickets`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching tickets", { error });
        return [];
      }
    },
    {
      tags: ["tickets", "reports"],
      revalidate: 180,
    }
  );
}

/**
 * Obtener movimientos de caja en el servidor
 */
async function getCashMovements() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching cash movements for reports...");

        const { data, error } = await supabase
          .from("cash_movements")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} cash movements`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching cash movements", { error });
        return [];
      }
    },
    {
      tags: ["cash-movements", "reports"],
      revalidate: 180,
    }
  );
}

/**
 * Obtener materiales en el servidor
 */
async function getMaterials() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching materials for reports...");

        const { data, error } = await supabase
          .from("materials")
          .select("*")
          .eq("is_active", true);

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} materials`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching materials", { error });
        return [];
      }
    },
    {
      tags: ["materials", "reports"],
      revalidate: 180,
    }
  );
}

/**
 * Obtener clientes en el servidor
 */
async function getClients() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching clients for reports...");

        const { data, error } = await supabase.from("clients").select("*");

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} clients`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching clients", { error });
        return [];
      }
    },
    {
      tags: ["clients", "reports"],
      revalidate: 180,
    }
  );
}

export default async function ReportsPage() {
  // Pre-fetch paralelo de todos los datos necesarios para reportes
  const queryClient = await prefetchQueries([
    {
      queryKey: queryKeys.tickets,
      queryFn: getTickets,
    },
    {
      queryKey: queryKeys.cashMovements,
      queryFn: getCashMovements,
    },
    {
      queryKey: queryKeys.materials.all,
      queryFn: getMaterials,
    },
    {
      queryKey: queryKeys.clients.all,
      queryFn: getClients,
    },
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<LoadingState message="Cargando reportes..." />}>
        <ReportManagement />
      </Suspense>
    </HydrationBoundary>
  );
}
