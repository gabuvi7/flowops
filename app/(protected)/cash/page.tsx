import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { CashManagement } from "@/components/cash";
import { LoadingState } from "@/components/shared";
import { prefetchQuery } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";

/**
 * Cash Page - Server Component con SSR/RSC
 *
 * Carga los últimos 1000 movimientos (híbrido: backend limit + frontend pagination)
 */

// Cache de 1 minuto para movimientos de caja (datos muy dinámicos)
export const revalidate = 60;

/**
 * Obtener movimientos de caja en el servidor (últimos 1000)
 */
async function getCashMovements() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching cash movements (last 1000)...");

        const { data, error } = await supabase
          .from("cash_movements")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(1000); // Híbrido: últimos 1000 movimientos

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} cash movements`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching cash movements", { error });
        return [];
      }
    },
    {
      tags: ["cash-movements", "cash-list"],
      revalidate: 60, // 1 minuto
    }
  );
}

export default async function CashPage() {
  // Pre-fetch de movimientos de caja
  const queryClient = await prefetchQuery({
    queryKey: queryKeys.cashMovements,
    queryFn: getCashMovements,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense
        fallback={<LoadingState message="Cargando movimientos de caja..." />}
      >
        <CashManagement />
      </Suspense>
    </HydrationBoundary>
  );
}
