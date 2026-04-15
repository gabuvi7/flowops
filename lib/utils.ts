import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Database } from '@/types/database'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Obtiene el nombre a mostrar de un cliente según su tipo
 * Esta es la función centralizada para formatear nombres de clientes
 */
export function getClientDisplayName(
  client:
    | Database['public']['Tables']['clients']['Row']
    | {
        person_type: 'particular' | 'persona_fisica' | 'persona_juridica'
        first_name?: string | null
        last_name?: string | null
        business_name?: string | null
      }
    | null
    | undefined
): string {
  if (!client) return 'Sin cliente'

  if (client.person_type === 'persona_fisica') {
    const fullName = `${client.first_name || ''} ${client.last_name || ''}`.trim()
    return fullName || 'Sin nombre'
  }

  if (client.person_type === 'persona_juridica') {
    return client.business_name || 'Sin nombre'
  }

  return 'Cliente Particular'
}
