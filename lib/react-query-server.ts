/**
 * Sistema de Hidratación React Query para Server Components
 *
 * Este módulo permite:
 * 1. Pre-fetch de datos en Server Components
 * 2. Hidratación de React Query con datos del servidor
 * 3. Evitar waterfalls y mejorar performance
 *
 * @example
 * ```typescript
 * // En un Server Component (page.tsx)
 * import { prefetchQuery } from '@/lib/react-query-server';
 *
 * export default async function Page() {
 *   const queryClient = await prefetchQuery({
 *     queryKey: ['tickets'],
 *     queryFn: async () => {
 *       const supabase = await createServerSupabaseClient();
 *       const { data } = await supabase.from('tickets').select();
 *       return data;
 *     }
 *   });
 *
 *   return (
 *     <HydrationBoundary state={dehydrate(queryClient)}>
 *       <TicketList />
 *     </HydrationBoundary>
 *   );
 * }
 * ```
 */

import {
  QueryClient,
  dehydrate,
  type DehydratedState,
} from "@tanstack/react-query";
import { cache } from "react";
import { logger } from "./logger";

/**
 * Cache de QueryClient por request (RSC)
 * Usa React.cache() para que sea singleton dentro del mismo request
 */
export const getQueryClient = cache(() => {
  logger.info("🔄 Creando nuevo QueryClient para SSR");

  return new QueryClient({
    defaultOptions: {
      queries: {
        // En servidor, no reintentar automáticamente
        retry: false,
        // No refetch en servidor
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        // Datos frescos por más tiempo en servidor
        staleTime: 60 * 1000, // 1 minuto
      },
    },
  });
});

/**
 * Tipo para opciones de prefetch
 */
type PrefetchOptions<TData = unknown> = {
  queryKey: readonly unknown[];
  queryFn: () => Promise<TData>;
  staleTime?: number;
};

/**
 * Prefetch de una query en Server Component
 *
 * @param options - Configuración de la query
 * @returns QueryClient con datos pre-fetched
 */
export async function prefetchQuery<TData = unknown>(
  options: PrefetchOptions<TData>
): Promise<QueryClient> {
  const queryClient = getQueryClient();

  try {
    logger.info("📡 Prefetching query", { queryKey: options.queryKey });

    await queryClient.prefetchQuery({
      queryKey: options.queryKey,
      queryFn: options.queryFn,
      staleTime: options.staleTime,
    });

    logger.info("✅ Query prefetched exitosamente", {
      queryKey: options.queryKey,
    });
  } catch (error) {
    logger.error("❌ Error en prefetch", {
      queryKey: options.queryKey,
      error,
    });
    // No throw - permitir que la app funcione sin SSR
  }

  return queryClient;
}

/**
 * Prefetch de múltiples queries en paralelo
 *
 * @param options - Array de configuraciones de queries
 * @returns QueryClient con todos los datos pre-fetched
 */
export async function prefetchQueries(
  options: PrefetchOptions[]
): Promise<QueryClient> {
  const queryClient = getQueryClient();

  try {
    logger.info("📡 Prefetching múltiples queries", {
      count: options.length,
      queryKeys: options.map((o) => o.queryKey),
    });

    await Promise.all(
      options.map((opt) =>
        queryClient.prefetchQuery({
          queryKey: opt.queryKey,
          queryFn: opt.queryFn,
          staleTime: opt.staleTime,
        })
      )
    );

    logger.info("✅ Todas las queries prefetched exitosamente");
  } catch (error) {
    logger.error("❌ Error en prefetch múltiple", { error });
    // No throw - permitir que la app funcione sin SSR
  }

  return queryClient;
}

/**
 * Deshidratar QueryClient para enviar al cliente
 *
 * @param queryClient - QueryClient con datos pre-fetched
 * @returns Estado deshidratado para el cliente
 */
export function dehydrateQueryClient(
  queryClient: QueryClient
): DehydratedState {
  return dehydrate(queryClient);
}

/**
 * Helper para prefetch con timeout
 * Útil para evitar que queries lentas bloqueen el SSR
 */
export async function prefetchWithTimeout<TData = unknown>(
  options: PrefetchOptions<TData>,
  timeoutMs: number = 3000
): Promise<QueryClient> {
  const queryClient = getQueryClient();

  const timeoutPromise = new Promise<void>((resolve) => {
    setTimeout(() => {
      logger.warn("⚠️ Prefetch timeout alcanzado", {
        queryKey: options.queryKey,
        timeout: timeoutMs,
      });
      resolve();
    }, timeoutMs);
  });

  const prefetchPromise = queryClient
    .prefetchQuery({
      queryKey: options.queryKey,
      queryFn: options.queryFn,
      staleTime: options.staleTime,
    })
    .then(() => {
      logger.info("✅ Query prefetched (antes de timeout)", {
        queryKey: options.queryKey,
      });
    })
    .catch((error) => {
      logger.error("❌ Error en prefetch con timeout", {
        queryKey: options.queryKey,
        error,
      });
    });

  await Promise.race([prefetchPromise, timeoutPromise]);

  return queryClient;
}

/**
 * Helper para obtener datos ya prefetched (sin refetch)
 * Útil para obtener datos en Server Components después de prefetch
 */
export function getQueryData<TData = unknown>(
  queryClient: QueryClient,
  queryKey: readonly unknown[]
): TData | undefined {
  return queryClient.getQueryData<TData>(queryKey);
}
