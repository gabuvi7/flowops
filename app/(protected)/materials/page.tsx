import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { MaterialManagement } from "@/components/materials";
import { LoadingState } from "@/components/shared";
import { prefetchQuery } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";

/**
 * Materials Page - Server Component con SSR/RSC
 */

// Cache de 3 minutos para materiales
export const revalidate = 180;

/**
 * Obtener materiales en el servidor
 */
async function getMaterials() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching materials...");

        const { data, error } = await supabase
          .from("materials")
          .select("*")
          .eq("is_active", true)
          .order("name");

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} materials`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching materials", { error });
        return [];
      }
    },
    {
      tags: ["materials", "materials-list"],
      revalidate: 180,
    }
  );
}

export default async function MaterialsPage() {
  // Pre-fetch de materiales
  const queryClient = await prefetchQuery({
    queryKey: queryKeys.materials.all,
    queryFn: getMaterials,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<LoadingState message="Cargando materiales..." />}>
        <MaterialManagement />
      </Suspense>
    </HydrationBoundary>
  );
}
