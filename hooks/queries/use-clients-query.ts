"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { handleSupabaseError, ValidationError } from "@/lib/error-handler";
import { logSupabaseError, logger } from "@/lib/logger";
import { useErrorHandler } from "@/hooks/use-error-handler";
import {
  createClientSchema,
  updateClientSchema,
  type CreateClientInput,
  type UpdateClientInput,
} from "@/lib/validations";
import {
  revalidateClientCache,
  revalidateDashboardCache,
} from "@/app/actions/revalidate";
import type { Database } from "@/types/database";
import { getClientDisplayName } from "@/lib/utils";

type Client = Database["public"]["Tables"]["clients"]["Row"];
type ClientInsert = Database["public"]["Tables"]["clients"]["Insert"];
type ClientUpdate = Database["public"]["Tables"]["clients"]["Update"];

/**
 * Hook para obtener todos los clientes activos
 */
export function useClientsQuery() {
  return useQuery({
    queryKey: queryKeys.clients.all,
    staleTime: 0,
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        logSupabaseError("fetchClients", error);
        throw handleSupabaseError(error, "fetchClients");
      }

      return data;
    },
  });
}

/**
 * Hook para obtener todos los clientes (activos e inactivos)
 */
export function useAllClientsQuery() {
  return useQuery({
    queryKey: ["clients", "all"],
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        logSupabaseError("fetchAllClients", error);
        throw handleSupabaseError(error, "fetchAllClients");
      }

      return data;
    },
  });
}

/**
 * Hook para obtener un cliente específico por ID
 */
export function useClientQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.client(id),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        logSupabaseError("fetchClient", error, { clientId: id });
        throw handleSupabaseError(error, "fetchClient");
      }

      return data;
    },
    enabled: !!id, // Solo ejecutar si hay ID
  });
}

function sanitizePostgrestValue(value: string): string {
  return value.replace(/[,().\\%_]/g, "");
}

/**
 * Hook para buscar clientes
 */
export function useClientSearchQuery(query: string) {
  return useQuery({
    queryKey: queryKeys.clients.search(query),
    queryFn: async () => {
      const sanitized = sanitizePostgrestValue(query);
      if (!sanitized) return [];

      const supabase = createClient();
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .eq("is_active", true)
        .or(
          `first_name.ilike.%${sanitized}%,last_name.ilike.%${sanitized}%,business_name.ilike.%${sanitized}%,document_number.ilike.%${sanitized}%,email.ilike.%${sanitized}%`
        )
        .order("created_at", { ascending: false });

      if (error) {
        logSupabaseError("searchClients", error, { query });
        throw handleSupabaseError(error, "searchClients");
      }

      return data;
    },
    enabled: query.length >= 2, // Solo buscar con al menos 2 caracteres
    staleTime: 30 * 1000, // Búsquedas se consideran stale más rápido (30s)
  });
}

/**
 * Hook para crear un nuevo cliente
 * Incluye validación automática con Zod
 */
export function useCreateClientMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (clientData: CreateClientInput | ClientInsert) => {
      // Validar datos con Zod antes de enviar a BD
      const validatedData = createClientSchema.parse(clientData);

      logger.info("Cliente validado correctamente", {
        person_type: validatedData.person_type,
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        business_name: validatedData.business_name,
      });

      const supabase = createClient();
      const { data, error } = await supabase
        .from("clients")
        .insert([validatedData as ClientInsert])
        .select()
        .single();

      if (error) {
        logSupabaseError("createClient", error, { clientData: validatedData });
        throw handleSupabaseError(error, "createClient");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });

      revalidateClientCache();
      revalidateDashboardCache();

      const clientName = getClientDisplayName(data);
      showSuccess(`Cliente "${clientName}" creado exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al crear cliente");
    },
  });
}

/**
 * Hook para actualizar un cliente existente
 * Incluye validación automática con Zod
 */
export function useUpdateClientMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: UpdateClientInput | ClientUpdate;
    }) => {
      // Validar datos con Zod antes de enviar a BD
      const validatedUpdates = updateClientSchema.parse(updates);

      logger.info("Actualización de cliente validada", { clientId: id });

      const supabase = createClient();
      const { data, error } = await supabase
        .from("clients")
        .update(validatedUpdates as ClientUpdate)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        logSupabaseError("updateClient", error, {
          clientId: id,
          updates: validatedUpdates,
        });
        throw handleSupabaseError(error, "updateClient");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.client(data.id) });

      revalidateClientCache();
      revalidateDashboardCache();

      const clientName = getClientDisplayName(data);
      showSuccess(`Cliente "${clientName}" actualizado exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al actualizar cliente");
    },
  });
}

/**
 * Hook para reactivar un cliente eliminado
 */
export function useReactivateClientMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();

      // Primero obtener los datos del cliente para el mensaje
      const { data: client } = await supabase
        .from("clients")
        .select("first_name, last_name, business_name, person_type")
        .eq("id", id)
        .single();

      const { error } = await supabase
        .from("clients")
        .update({ is_active: true })
        .eq("id", id);

      if (error) {
        logSupabaseError("reactivateClient", error, { clientId: id });
        throw handleSupabaseError(error, "reactivateClient");
      }

      const clientName = client ? getClientDisplayName(client as Client) : "";
      return { id, name: clientName };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });

      revalidateClientCache();
      revalidateDashboardCache();

      showSuccess(
        `Cliente ${data.name ? `"${data.name}"` : ""} reactivado exitosamente`
      );
    },
    onError: (error) => {
      handleError(error, "Error al reactivar cliente");
    },
  });
}

/**
 * Hook para eliminar un cliente (soft delete)
 */
export function useDeleteClientMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();

      // Primero obtener los datos del cliente para el mensaje
      const { data: client } = await supabase
        .from("clients")
        .select("first_name, last_name, business_name, person_type")
        .eq("id", id)
        .single();

      const { error } = await supabase
        .from("clients")
        .update({ is_active: false })
        .eq("id", id);

      if (error) {
        logSupabaseError("deleteClient", error, { clientId: id });
        throw handleSupabaseError(error, "deleteClient");
      }

      const clientName = client ? getClientDisplayName(client as Client) : "";
      return { id, name: clientName };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.all });

      revalidateClientCache();
      revalidateDashboardCache();

      showSuccess(
        `Cliente ${data.name ? `"${data.name}"` : ""} eliminado exitosamente`
      );
    },
    onError: (error) => {
      handleError(error, "Error al eliminar cliente");
    },
  });
}
