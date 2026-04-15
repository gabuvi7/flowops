import { QueryClient } from "@tanstack/react-query";
import { logger } from "./logger";

/**
 * Configuración del QueryClient para React Query
 *
 * Configuración optimizada para:
 * - Cache inteligente de datos
 * - Retry automático en errores de red
 * - Logging de errores
 * - Refetch en background
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Tiempo que los datos se consideran "frescos" (sin refetch)
      staleTime: 5 * 60 * 1000, // 5 minutos

      // Tiempo que los datos se mantienen en cache
      gcTime: 10 * 60 * 1000, // 10 minutos (antes era cacheTime)

      // Reintentar solo 2 veces en caso de error
      retry: 2,

      // Delay entre reintentos (exponencial: 1s, 2s, 4s)
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Refetch cuando la ventana recupera el foco
      refetchOnWindowFocus: true,

      // Refetch cuando se reconecta a internet
      refetchOnReconnect: true,

      // Refetch en mount si los datos están stale (comportamiento por defecto de React Query).
      // Necesario para que invalidaciones hechas desde otra página surtan efecto al navegar.
      refetchOnMount: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

/**
 * Keys para las queries - mantiene consistencia en toda la app
 */
export const queryKeys = {
  // Clients
  clients: {
    all: ["clients"] as const,
    detail: (id: string) => ["clients", id] as const,
    search: (query: string) => ["clients", "search", query] as const,
  },
  client: (id: string) => ["clients", id] as const,

  // Client Account Movements
  clientAccountMovements: (
    clientId: string,
    currency?: "ARS" | "USD" | "ALL"
  ) => ["client-account-movements", clientId, currency] as const,
  clientAccountSummary: (clientId: string) =>
    ["client-account-summary", clientId] as const,

  // Tickets
  tickets: ["tickets"] as const,
  ticket: (id: string) => ["tickets", id] as const,
  ticketsByClient: (clientId: string) =>
    ["tickets", "client", clientId] as const,
  ticketStats: (startDate?: string, endDate?: string) =>
    ["tickets", "stats", startDate, endDate] as const,

  // Materials
  materials: {
    all: ["materials"] as const,
    detail: (id: string) => ["materials", id] as const,
    lowStock: () => ["materials", "low-stock"] as const,
  },

  // Cash Movements
  cashMovements: ["cash-movements"] as const,
  cashMovement: (id: string) => ["cash-movements", id] as const,
  cashBalance: (currency: "ARS" | "USD") =>
    ["cash-movements", "balance", currency] as const,
  cashMovementsByPeriod: (startDate: string, endDate: string) =>
    ["cash-movements", "period", startDate, endDate] as const,
  cashStats: (startDate?: string, endDate?: string) =>
    ["cash-movements", "stats", startDate, endDate] as const,

  // Users
  users: {
    all: ["users"] as const,
    detail: (id: string) => ["users", id] as const,
    active: ["users", "active"] as const,
    inactive: ["users", "inactive"] as const,
  },

  // Dashboard
  dashboard: {
    stats: () => ["dashboard", "stats"] as const,
    recentTransactions: () => ["dashboard", "recent-transactions"] as const,
  },
} as const;
