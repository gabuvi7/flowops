import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig, isSupabaseConfigured } from "@/lib/config";

// Re-exportar para compatibilidad con código existente
export { isSupabaseConfigured };

/**
 * Cliente de Supabase para el navegador (client-side)
 * SOLO PARA COMPONENTES CLIENTE
 *
 * Usa la configuración validada centralmente desde lib/config.ts
 *
 * @example
 * ```typescript
 * import { createClient } from '@/lib/supabase';
 *
 * const supabase = createClient();
 * const { data, error } = await supabase.from('clients').select();
 * ```
 */
export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase no está configurado. Configure las variables de entorno primero. Ver .env.example para detalles."
    );
  }

  return createBrowserClient(supabaseConfig.url, supabaseConfig.anonKey);
}

// Tipos de usuario para TypeScript
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "Administrador" | "Operador" | "Consultor";
  is_active: boolean;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

// Tipos de autenticación
export interface AuthUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    role?: string;
  };
}
