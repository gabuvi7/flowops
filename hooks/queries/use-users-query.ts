"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { AppError, handleSupabaseError } from "@/lib/error-handler";
import { logSupabaseError } from "@/lib/logger";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { revalidateUserCache } from "@/app/actions/revalidate";
import type { Database } from "@/types/database";

type User = Database["public"]["Tables"]["users"]["Row"];
type UserInsert = Database["public"]["Tables"]["users"]["Insert"];
type UserUpdate = Database["public"]["Tables"]["users"]["Update"];

/**
 * Hook para obtener todos los usuarios
 */
export function useUsersQuery() {
  return useQuery({
    queryKey: queryKeys.users.all,
    queryFn: async () => {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("users")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          logSupabaseError("fetchUsers", error);
          throw handleSupabaseError(error, "fetchUsers");
        }

        return data as User[];
      } catch (e) {
        if (e instanceof AppError) throw e;
        throw handleSupabaseError(e, "fetchUsers");
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
}

/**
 * Hook para obtener un usuario por ID
 */
export function useUserQuery(userId: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: async () => {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("users")
          .select("*")
          .eq("id", userId)
          .single();

        if (error) {
          logSupabaseError("fetchUser", error);
          throw handleSupabaseError(error, "fetchUser");
        }

        return data as User;
      } catch (e) {
        if (e instanceof AppError) throw e;
        throw handleSupabaseError(e, "fetchUser");
      }
    },
    enabled: !!userId,
  });
}

/**
 * Hook para crear un nuevo usuario
 *
 * Usa la API route /api/users/create que crea el usuario en:
 * 1. Supabase Auth (con invitación por email)
 * 2. Tabla users de la BD
 */
export function useCreateUserMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (userData: {
      email: string;
      full_name: string;
      role: string;
    }) => {
      // Llamar a la API route que usa el Admin API
      const response = await fetch("/api/users/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (!response.ok) {
        const message =
          typeof result.error === "string" && result.error.trim()
            ? result.error
            : "Error al crear usuario";
        throw new AppError(message, "API_ERROR", response.status, true);
      }

      return result.user as User;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      revalidateUserCache();
      showSuccess(
        "Usuario creado exitosamente. Se ha enviado un email de invitación."
      );
    },
    onError: (error) => handleError(error),
  });
}

/**
 * Hook para actualizar un usuario
 */
export function useUpdateUserMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: UserUpdate;
    }) => {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("users")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        logSupabaseError("updateUser", error);
        throw handleSupabaseError(error, "updateUser");
      }

      return data as User;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.users.detail(data.id),
      });
      revalidateUserCache();
      showSuccess("Usuario actualizado exitosamente");
    },
    onError: (error) => handleError(error),
  });
}

/**
 * Hook para eliminar un usuario (soft delete - is_active = false)
 */
export function useDeleteUserMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (userId: string) => {
      const supabase = createClient();

      // Soft delete - solo marcamos como inactivo
      const { data, error } = await supabase
        .from("users")
        .update({ is_active: false })
        .eq("id", userId)
        .select()
        .single();

      if (error) {
        logSupabaseError("deleteUser", error);
        throw handleSupabaseError(error, "deleteUser");
      }

      return data as User;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      revalidateUserCache();
      showSuccess("Usuario desactivado exitosamente");
    },
    onError: (error) => handleError(error),
  });
}

/**
 * Hook para reactivar un usuario
 */
export function useActivateUserMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (userId: string) => {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("users")
        .update({ is_active: true })
        .eq("id", userId)
        .select()
        .single();

      if (error) {
        logSupabaseError("activateUser", error);
        throw handleSupabaseError(error, "activateUser");
      }

      return data as User;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      revalidateUserCache();
      showSuccess("Usuario activado exitosamente");
    },
    onError: (error) => handleError(error),
  });
}
