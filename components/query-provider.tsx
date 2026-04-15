"use client";

import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  HydrationBoundary,
  type DehydratedState,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { featureFlags, isDevelopment } from "@/lib/config";

interface QueryProviderProps {
  children: React.ReactNode;
  /**
   * Estado deshidratado desde Server Components (opcional)
   * Si se proporciona, se hidratará React Query con estos datos
   */
  dehydratedState?: DehydratedState;
}

/**
 * Provider de React Query con soporte para hidratación desde SSR
 *
 * @example
 * Sin hidratación (comportamiento actual):
 * ```tsx
 * <QueryProvider>
 *   <App />
 * </QueryProvider>
 * ```
 *
 * @example
 * Con hidratación desde Server Component:
 * ```tsx
 * <QueryProvider dehydratedState={dehydratedState}>
 *   <App />
 * </QueryProvider>
 * ```
 */
export function QueryProvider({
  children,
  dehydratedState,
}: QueryProviderProps) {
  // Crear QueryClient en cliente (una sola vez por componente)
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Tiempo que los datos se consideran "frescos" (sin refetch)
            staleTime: 5 * 60 * 1000, // 5 minutos

            // Tiempo que los datos se mantienen en cache
            gcTime: 10 * 60 * 1000, // 10 minutos

            // Reintentar solo 2 veces en caso de error
            retry: 2,

            // Delay entre reintentos (exponencial: 1s, 2s, 4s)
            retryDelay: (attemptIndex) =>
              Math.min(1000 * 2 ** attemptIndex, 30000),

            // Refetch cuando la ventana recupera el foco
            refetchOnWindowFocus: true,

            // Refetch cuando se reconecta a internet
            refetchOnReconnect: true,

            // Refetch en mount si los datos están stale (necesario para que
            // invalidaciones hechas desde otra página surtan efecto al navegar)
            refetchOnMount: true,
          },
          mutations: {
            // Retry solo una vez en mutations
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <HydrationBoundary state={dehydratedState}>{children}</HydrationBoundary>
      {isDevelopment && featureFlags.enableQueryDevtools && (
        <ReactQueryDevtools initialIsOpen={false} position="bottom" />
      )}
    </QueryClientProvider>
  );
}
