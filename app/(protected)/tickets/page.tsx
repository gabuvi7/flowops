import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { TicketManagement } from "@/components/tickets";
import { LoadingState } from "@/components/shared";
import { prefetchQueries } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";

/**
 * Tickets Page - Server Component con SSR/RSC
 *
 * Pre-fetch de tickets, materials y clients en paralelo
 */

// Cache de 1 minuto para tickets (datos más dinámicos)
export const revalidate = 60;

/**
 * Obtener tickets en el servidor
 */
async function getTickets() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching tickets...");

        const { data, error } = await supabase
          .from("tickets")
          .select(
            `
            *,
            client:clients(*),
            ticket_items(
              *,
              material:materials(*)
            )
          `
          )
          .order("created_at", { ascending: false });

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} tickets`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching tickets", { error });
        return []; // No throw - permitir que la app funcione
      }
    },
    {
      tags: ["tickets", "tickets-list"],
      revalidate: 60,
    }
  );
}

/**
 * Obtener materials activos en el servidor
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
      revalidate: 300, // 5 minutos - menos dinámico
    }
  );
}

/**
 * Obtener clients activos en el servidor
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
      revalidate: 300, // 5 minutos
    }
  );
}

export default async function TicketsPage() {
  // Pre-fetch paralelo de todos los datos necesarios
  const queryClient = await prefetchQueries([
    {
      queryKey: queryKeys.tickets,
      queryFn: getTickets,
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
      <Suspense fallback={<LoadingState message="Cargando boletas..." />}>
        <TicketManagement />
      </Suspense>
    </HydrationBoundary>
  );
}
