/**
 * Hook para navegación rápida con prefetch automático
 *
 * Optimiza la navegación entre páginas con:
 * - Prefetch automático en hover
 * - Navegación inmediata con feedback visual
 * - Cache inteligente de rutas
 */

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

export function useFastNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const prefetchedRoutes = useRef(new Set<string>());

  /**
   * Navegación rápida con feedback inmediato
   */
  const navigateTo = useCallback(
    (href: string, onNavigate?: () => void) => {
      // Ejecutar callback inmediatamente para feedback visual
      onNavigate?.();

      // Navegar usando router.push
      router.push(href);
    },
    [router]
  );

  /**
   * Prefetch de una ruta (solo si no se ha prefetcheado antes)
   */
  const prefetchRoute = useCallback(
    (href: string) => {
      if (!prefetchedRoutes.current.has(href) && href !== pathname) {
        router.prefetch(href);
        prefetchedRoutes.current.add(href);
      }
    },
    [router, pathname]
  );

  /**
   * Prefetch de múltiples rutas
   */
  const prefetchRoutes = useCallback(
    (routes: string[]) => {
      routes.forEach((route) => {
        if (route !== pathname) {
          prefetchRoute(route);
        }
      });
    },
    [pathname, prefetchRoute]
  );

  /**
   * Prefetch en hover con debounce
   */
  const prefetchOnHover = useCallback(
    (href: string) => {
      // Pequeño delay para evitar prefetch innecesario
      const timeoutId = setTimeout(() => {
        prefetchRoute(href);
      }, 100);

      return () => clearTimeout(timeoutId);
    },
    [prefetchRoute]
  );

  return {
    navigateTo,
    prefetchRoute,
    prefetchRoutes,
    prefetchOnHover,
  };
}
