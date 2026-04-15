import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { UserManagement } from "@/components/users";
import { LoadingState } from "@/components/shared";
import { prefetchQuery } from "@/lib/react-query-server";
import { createServerSupabaseClient, cachedQuery } from "@/lib/supabase-server";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";

/**
 * Users Page - Server Component con SSR/RSC
 */

// Cache de 2 minutos para usuarios
export const revalidate = 120;

/**
 * Obtener usuarios en el servidor
 */
async function getUsers() {
  return cachedQuery(
    async () => {
      const supabase = await createServerSupabaseClient();

      try {
        logger.info("🔄 [SSR] Fetching users...");

        const { data, error } = await supabase
          .from("users")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;

        logger.info(`✅ [SSR] Fetched ${data?.length || 0} users`);
        return data || [];
      } catch (error: any) {
        logger.error("❌ [SSR] Error fetching users", { error });
        return [];
      }
    },
    {
      tags: ["users", "users-list"],
      revalidate: 120,
    }
  );
}

export default async function UsersPage() {
  // Pre-fetch de usuarios
  const queryClient = await prefetchQuery({
    queryKey: queryKeys.users.all,
    queryFn: getUsers,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<LoadingState message="Cargando usuarios..." />}>
        <UserManagement />
      </Suspense>
    </HydrationBoundary>
  );
}
