import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { supabaseConfig } from "@/lib/config";
import { logger } from "./logger";

/**
 * Cliente de Supabase para server-side (Server Components, Server Actions, Route Handlers)
 *
 * Usa la configuración validada centralmente desde lib/config.ts
 *
 * @example
 * ```typescript
 * import { createServerSupabaseClient } from '@/lib/supabase-server';
 *
 * const supabase = await createServerSupabaseClient();
 * const { data, error } = await supabase.from('clients').select();
 * ```
 */
export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // El método `setAll` fue llamado desde un Server Component.
          // Esto puede ser ignorado si tienes middleware refrescando
          // las sesiones de usuario.
        }
      },
    },
  });
}

/**
 * Opciones de caché para queries de Supabase
 */
export type CacheOptions = {
  /**
   * Tags para invalidación de cache
   * @example ['tickets', 'tickets-list']
   */
  tags?: string[];
  /**
   * Tiempo de revalidación en segundos
   * @default 60 (1 minuto)
   */
  revalidate?: number | false;
};

/**
 * Wrapper para queries de Supabase con cache de Next.js
 *
 * Usa unstable_cache de Next.js para cachear resultados en el servidor
 * y permitir revalidación granular con tags.
 *
 * @example
 * ```typescript
 * const tickets = await cachedQuery(
 *   async () => {
 *     const supabase = await createServerSupabaseClient();
 *     const { data } = await supabase.from('tickets').select();
 *     return data;
 *   },
 *   {
 *     tags: ['tickets', 'tickets-list'],
 *     revalidate: 300, // 5 minutos
 *   }
 * );
 * ```
 */
export async function cachedQuery<T>(
  queryFn: () => Promise<T>,
  options?: CacheOptions
): Promise<T> {
  const { tags = [], revalidate = 60 } = options || {};

  logger.info("🔍 Ejecutando cachedQuery", { tags, revalidate });

  // Si no hay tags, ejecutar sin cache
  if (tags.length === 0) {
    logger.warn("⚠️ cachedQuery sin tags - ejecutando sin cache");
    return queryFn();
  }

  const cached = unstable_cache(queryFn, tags, {
    revalidate: revalidate === false ? false : revalidate,
    tags,
  });

  const result = await cached();

  logger.info("✅ cachedQuery ejecutada", { tags });

  return result;
}

/**
 * Helper para invalidar cache por tags
 * Se usa en Server Actions después de mutaciones
 *
 * @example
 * ```typescript
 * import { revalidateCache } from '@/lib/supabase-server';
 *
 * // En un Server Action
 * 'use server'
 * export async function createTicket(data) {
 *   // ... crear ticket
 *   await revalidateCache(['tickets', 'tickets-list']);
 * }
 * ```
 */
export async function revalidateCache(tags: string[]): Promise<void> {
  const { revalidateTag } = await import("next/cache");

  logger.info("♻️ Revalidando cache", { tags });

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  logger.info("✅ Cache revalidado", { tags });
}

/**
 * Helper para revalidar paths específicos
 */
export async function revalidatePath(path: string): Promise<void> {
  const { revalidatePath: nextRevalidatePath } = await import("next/cache");

  logger.info("♻️ Revalidando path", { path });
  nextRevalidatePath(path);
  logger.info("✅ Path revalidado", { path });
}
