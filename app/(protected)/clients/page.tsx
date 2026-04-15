import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { ClientManagement } from "@/components/clients";
import { LoadingState } from "@/components/shared";
import { prefetchQuery } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";

/**
 * Clients Page - Server Component con SSR/RSC
 */

// Cache de 3 minutos para clientes
export const revalidate = 180;

/**
 * Obtener clientes en el servidor
 */
async function getClients() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching clients...");

        const { data, error } = await supabase
          .from("clients")
          .select("*")
          .eq("is_active", true)
          .order("name");

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} clients`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching clients", { error });
        return [];
      }
    },
    {
      tags: ["clients", "clients-list"],
      revalidate: 180,
    }
  );
}

export default async function ClientsPage() {
  // Pre-fetch de clientes
  const queryClient = await prefetchQuery({
    queryKey: queryKeys.clients.all,
    queryFn: getClients,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<LoadingState message="Cargando clientes..." />}>
        <ClientManagement />
      </Suspense>
    </HydrationBoundary>
  );
}
