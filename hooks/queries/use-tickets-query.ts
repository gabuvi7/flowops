"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { handleSupabaseError } from "@/lib/error-handler";
import { logSupabaseError, logger } from "@/lib/logger";
import { useErrorHandler } from "@/hooks/use-error-handler";
import {
  createTicketWithItemsSchema,
  updateTicketWithItemsSchema,
  updateTicketStatusSchema,
  cancelTicketSchema,
  type CreateTicketWithItemsInput,
  type UpdateTicketWithItemsInput,
  type UpdateTicketStatusInput,
  type CancelTicketInput,
} from "@/lib/validations";
import {
  revalidateTicketCache,
  revalidateClientCache,
  revalidateCashCache,
  revalidateDashboardCache,
} from "@/app/actions/revalidate";
import type { Database } from "@/types/database";

type Ticket = Database["public"]["Tables"]["tickets"]["Row"] & {
  client?: Database["public"]["Tables"]["clients"]["Row"];
  ticket_items?: (Database["public"]["Tables"]["ticket_items"]["Row"] & {
    material?: Database["public"]["Tables"]["materials"]["Row"];
  })[];
};

type TicketInsert = Database["public"]["Tables"]["tickets"]["Insert"];
type TicketUpdate = Database["public"]["Tables"]["tickets"]["Update"];
type TicketItemInsert = Database["public"]["Tables"]["ticket_items"]["Insert"];

/**
 * Hook para obtener todas las boletas
 */
export function useTicketsQuery() {
  return useQuery({
    queryKey: queryKeys.tickets,
    staleTime: 0,
    queryFn: async () => {
      const supabase = createClient();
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

      if (error) {
        logSupabaseError("fetchTickets", error);
        throw handleSupabaseError(error, "fetchTickets");
      }

      return data as Ticket[];
    },
  });
}

/**
 * Hook para obtener una boleta específica por ID
 */
export function useTicketQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: async () => {
      const supabase = createClient();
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
        .eq("id", id)
        .single();

      if (error) {
        logSupabaseError("fetchTicket", error, { ticketId: id });
        throw handleSupabaseError(error, "fetchTicket");
      }

      return data as Ticket;
    },
    enabled: !!id,
  });
}

/**
 * Hook para obtener boletas de un cliente específico
 */
export function useTicketsByClientQuery(clientId: string) {
  return useQuery({
    queryKey: queryKeys.ticketsByClient(clientId),
    queryFn: async () => {
      const supabase = createClient();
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
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      if (error) {
        logSupabaseError("fetchTicketsByClient", error, { clientId });
        throw handleSupabaseError(error, "fetchTicketsByClient");
      }

      return data as Ticket[];
    },
    enabled: !!clientId,
  });
}

/**
 * Hook para obtener estadísticas de boletas
 */
export function useTicketStatsQuery(startDate?: string, endDate?: string) {
  return useQuery({
    queryKey: queryKeys.ticketStats(startDate, endDate),
    queryFn: async () => {
      const supabase = createClient();
      let query = supabase
        .from("tickets")
        .select("ticket_type, total_amount, currency, status");

      if (startDate) query = query.gte("created_at", startDate);
      if (endDate) query = query.lte("created_at", endDate);

      const { data, error } = await query;

      if (error) {
        logSupabaseError("fetchTicketStats", error, { startDate, endDate });
        throw handleSupabaseError(error, "fetchTicketStats");
      }

      const stats = {
        totalTickets: data?.length || 0,
        totalIngresos:
          data?.filter((t) => t.ticket_type === "ingreso").length || 0,
        totalEgresos:
          data?.filter((t) => t.ticket_type === "egreso").length || 0,
        totalAmountARS:
          data
            ?.filter((t) => t.currency === "ARS")
            .reduce((sum, t) => sum + (t.total_amount || 0), 0) || 0,
        totalAmountUSD:
          data
            ?.filter((t) => t.currency === "USD")
            .reduce((sum, t) => sum + (t.total_amount || 0), 0) || 0,
        pendingTickets:
          data?.filter((t) => t.status === "pendiente").length || 0,
      };

      return stats;
    },
    staleTime: 2 * 60 * 1000, // Stats se consideran stale más rápido (2 min)
  });
}

/**
 * Hook para crear una nueva boleta con items
 * Incluye validación automática con Zod
 */
export function useCreateTicketMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async ({
      ticketData,
      items,
    }:
      | CreateTicketWithItemsInput
      | { ticketData: TicketInsert; items: TicketItemInsert[] }) => {
      const validatedData = createTicketWithItemsSchema.parse({
        ticketData,
        items,
      });

      logger.info("Boleta con items validada correctamente", {
        itemsCount: validatedData.items.length,
        ticketType: validatedData.ticketData.ticket_type,
        total: validatedData.ticketData.total_amount,
        currency: validatedData.ticketData.currency,
      });

      const supabase = createClient();
      const td = validatedData.ticketData;

      const itemsForRpc = validatedData.items.map((item) => ({
        material_id: item.material_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_percentage: item.discount_percentage,
        line_total: item.line_total,
      }));

      // Creación atómica: número, ticket e items en una sola transacción DB.
      // Si cualquier paso o trigger falla, PostgreSQL hace rollback completo.
      const { data: ticketId, error: rpcError } = await supabase.rpc(
        "create_ticket_with_items",
        {
          p_ticket_type: td.ticket_type,
          p_client_id: td.client_id ?? null,
          p_currency: td.currency,
          p_subtotal: td.subtotal,
          p_discount_percentage: td.discount_percentage,
          p_discount_amount: td.discount_amount,
          p_total_amount: td.total_amount,
          p_status: td.status,
          p_payment_date: td.payment_date ?? null,
          p_notes: td.notes ?? null,
          p_created_by: td.created_by ?? null,
          p_items: itemsForRpc,
        }
      );

      if (rpcError) {
        logSupabaseError("createTicketWithItems", rpcError, {
          ticketData: td,
        });
        throw handleSupabaseError(rpcError, "createTicketWithItems");
      }

      // El RPC retorna solo el UUID; traemos el ticket completo para onSuccess.
      const { data: ticket, error: fetchError } = await supabase
        .from("tickets")
        .select("*")
        .eq("id", ticketId)
        .single();

      if (fetchError) {
        logSupabaseError("fetchCreatedTicket", fetchError, { ticketId });
        throw handleSupabaseError(fetchError, "fetchCreatedTicket");
      }

      logger.event("ticket_created", {
        ticketId: ticket.id,
        ticketNumber: ticket.ticket_number,
        type: ticket.ticket_type,
        amount: ticket.total_amount,
        currency: ticket.currency,
      });

      return ticket;
    },
    onSuccess: (data) => {
      // Invalidar queries relevantes
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticketStats() });
      
      // Invalidar dashboard para reflejar cambios
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashMovements });

      // Invalidar cache server-side de Next.js
      revalidateTicketCache();
      revalidateDashboardCache();
      revalidateCashCache();

      if (data.client_id) {
        // Invalidar boletas del cliente
        queryClient.invalidateQueries({
          queryKey: queryKeys.ticketsByClient(data.client_id),
        });
        
        // Invalidar cuenta corriente del cliente
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey[0] === "client-account-movements" &&
            query.queryKey[1] === data.client_id,
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clientAccountSummary(data.client_id),
        });
        
        // Invalidar lista de clientes (para actualizar balances)
        queryClient.invalidateQueries({
          queryKey: queryKeys.clients.all,
        });

        revalidateClientCache();
      }

      showSuccess(`Boleta ${data.ticket_number} creada exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al crear boleta");
    },
  });
}

/**
 * Hook para actualizar una boleta pendiente con sus items
 * Solo permite editar boletas en estado "pendiente"
 */
export function useUpdateTicketMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async ({
      ticketId,
      ticketData,
      items,
    }: {
      ticketId: string;
      ticketData: any;
      items: any[];
    }) => {
      const validatedData = updateTicketWithItemsSchema.parse({
        ticketId,
        ticketData,
        items,
      });

      logger.info("Actualización de boleta validada correctamente", {
        ticketId: validatedData.ticketId,
        itemsCount: validatedData.items.length,
        total: validatedData.ticketData.total_amount,
      });

      const supabase = createClient();
      const td = validatedData.ticketData;

      const itemsForRpc = validatedData.items.map((item) => ({
        material_id: item.material_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_percentage: item.discount_percentage,
        line_total: item.line_total,
      }));

      const { data: returnedId, error: rpcError } = await supabase.rpc(
        "update_ticket_with_items",
        {
          p_ticket_id: validatedData.ticketId,
          p_client_id: td.client_id ?? null,
          p_currency: td.currency,
          p_subtotal: td.subtotal,
          p_discount_percentage: td.discount_percentage,
          p_discount_amount: td.discount_amount,
          p_total_amount: td.total_amount,
          p_notes: td.notes ?? null,
          p_updated_by: null,
          p_items: itemsForRpc,
        }
      );

      if (rpcError) {
        logSupabaseError("updateTicketWithItems", rpcError, {
          ticketId: validatedData.ticketId,
        });
        throw handleSupabaseError(rpcError, "updateTicketWithItems");
      }

      const { data: ticket, error: fetchError } = await supabase
        .from("tickets")
        .select("*")
        .eq("id", returnedId)
        .single();

      if (fetchError) {
        logSupabaseError("fetchUpdatedTicket", fetchError, {
          ticketId: returnedId,
        });
        throw handleSupabaseError(fetchError, "fetchUpdatedTicket");
      }

      logger.event("ticket_updated", {
        ticketId: ticket.id,
        ticketNumber: ticket.ticket_number,
        type: ticket.ticket_type,
        amount: ticket.total_amount,
        currency: ticket.currency,
      });

      return ticket;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticketStats() });
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.stats(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashMovements });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.all,
      });

      revalidateTicketCache();
      revalidateDashboardCache();
      revalidateCashCache();

      if (data.client_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.ticketsByClient(data.client_id),
        });
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey[0] === "client-account-movements" &&
            query.queryKey[1] === data.client_id,
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clientAccountSummary(data.client_id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clients.all,
        });

        revalidateClientCache();
      }

      showSuccess(`Boleta ${data.ticket_number} actualizada exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al actualizar boleta");
    },
  });
}

/**
 * Hook para actualizar el estado de una boleta
 * Incluye validación automática con Zod
 */
export function useUpdateTicketStatusMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      status: string;
      paymentDate?: string;
    }) => {
      // Validar datos con Zod antes de enviar a BD
      const validatedData = updateTicketStatusSchema.parse({
        id: input.id,
        status: input.status,
        payment_date: input.paymentDate,
      });

      logger.info("Actualización de estado de boleta validada", {
        ticketId: validatedData.id,
        status: validatedData.status,
      });

      const supabase = createClient();
      const updates: TicketUpdate = { status: validatedData.status };
      if (validatedData.payment_date)
        updates.payment_date = validatedData.payment_date;

      const { data, error } = await supabase
        .from("tickets")
        .update(updates)
        .eq("id", validatedData.id)
        .select()
        .single();

      if (error) {
        logSupabaseError("updateTicketStatus", error, {
          ticketId: validatedData.id,
          status: validatedData.status,
        });
        throw handleSupabaseError(error, "updateTicketStatus");
      }

      return data;
    },
    onSuccess: (data) => {
      // Invalidar queries relevantes
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticketStats() });
      
      // Invalidar dashboard y caja
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashMovements });

      // Invalidar cache server-side de Next.js
      revalidateTicketCache();
      revalidateDashboardCache();
      revalidateCashCache();
      
      // Invalidar queries de cuenta corriente si la boleta tiene cliente
      if (data.client_id) {
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey[0] === "client-account-movements" &&
            query.queryKey[1] === data.client_id,
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clientAccountSummary(data.client_id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.ticketsByClient(data.client_id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clients.all,
        });

        revalidateClientCache();
      }

      showSuccess(`Boleta actualizada a "${data.status}"`);
    },
    onError: (error) => {
      handleError(error, "Error al actualizar boleta");
    },
  });
}

/**
 * Hook para cancelar una boleta con motivo de auditoría
 * Incluye validación automática con Zod
 */
export function useCancelTicketMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (input: CancelTicketInput) => {
      // Validar datos con Zod
      const validatedData = cancelTicketSchema.parse(input);

      logger.info("Cancelación de boleta validada", {
        ticketId: validatedData.id,
        reason: validatedData.cancelled_reason,
      });

      const supabase = createClient();

      const { data, error } = await supabase
        .from("tickets")
        .update({
          status: "cancelada",
          cancelled_reason: validatedData.cancelled_reason,
          cancelled_by: validatedData.cancelled_by,
          cancelled_at: new Date().toISOString(),
        })
        .eq("id", validatedData.id)
        .select()
        .single();

      if (error) {
        logSupabaseError("cancelTicket", error, {
          ticketId: validatedData.id,
        });
        throw handleSupabaseError(error, "cancelTicket");
      }

      return data;
    },
    onSuccess: (data) => {
      // Invalidar todas las queries relacionadas
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticket(data.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.ticketStats() });
      
      // Invalidar dashboard y caja
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      queryClient.invalidateQueries({ queryKey: queryKeys.cashMovements });

      // Invalidar cache server-side de Next.js
      revalidateTicketCache();
      revalidateDashboardCache();
      revalidateCashCache();

      // Invalidar cuenta corriente si hay cliente asociado
      if (data.client_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.ticketsByClient(data.client_id),
        });
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey[0] === "client-account-movements" &&
            query.queryKey[1] === data.client_id,
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clientAccountSummary(data.client_id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.clients.all,
        });

        revalidateClientCache();
      }

      showSuccess(`Boleta ${data.ticket_number} cancelada exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al cancelar boleta");
    },
  });
}
