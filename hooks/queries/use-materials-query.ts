"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { handleSupabaseError } from "@/lib/error-handler";
import { logSupabaseError, logger } from "@/lib/logger";
import { useErrorHandler } from "@/hooks/use-error-handler";
import {
  createMaterialSchema,
  updateMaterialSchema,
  updateStockSchema,
  type CreateMaterialInput,
  type UpdateMaterialInput,
  type UpdateStockInput,
} from "@/lib/validations";
import {
  revalidateMaterialCache,
  revalidateDashboardCache,
} from "@/app/actions/revalidate";
import type { Database } from "@/types/database";

type Material = Database["public"]["Tables"]["materials"]["Row"];
type MaterialInsert = Database["public"]["Tables"]["materials"]["Insert"];
type MaterialUpdate = Database["public"]["Tables"]["materials"]["Update"];

/**
 * Hook para obtener todos los materiales activos
 */
export function useMaterialsQuery() {
  return useQuery({
    queryKey: queryKeys.materials.all,
    staleTime: 0,
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .eq("is_active", true)
        .order("category", { ascending: true })
        .order("name", { ascending: true });

      if (error) {
        logSupabaseError("fetchMaterials", error);
        throw handleSupabaseError(error, "fetchMaterials");
      }

      return data;
    },
  });
}

/**
 * Hook para obtener un material específico por ID
 */
export function useMaterialQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.materials.detail(id),
    queryFn: async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        logSupabaseError("fetchMaterial", error, { materialId: id });
        throw handleSupabaseError(error, "fetchMaterial");
      }

      return data;
    },
    enabled: !!id,
  });
}

/**
 * Hook para obtener materiales con stock bajo
 */
export function useLowStockMaterialsQuery() {
  return useQuery({
    queryKey: queryKeys.materials.lowStock(),
    queryFn: async () => {
      const supabase = createClient();
      // PostgREST no soporta comparación columna-vs-columna,
      // así que filtramos en el cliente.
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .eq("is_active", true)
        .order("current_stock", { ascending: true });

      if (error) {
        logSupabaseError("fetchLowStockMaterials", error);
        throw handleSupabaseError(error, "fetchLowStockMaterials");
      }

      return (data ?? []).filter((m) => m.current_stock <= m.min_stock);
    },
    staleTime: 2 * 60 * 1000, // Refrescar cada 2 minutos (importante para alertas)
  });
}

/**
 * Hook para crear un nuevo material
 * Incluye validación automática con Zod
 */
export function useCreateMaterialMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (materialData: CreateMaterialInput | MaterialInsert) => {
      // Validar datos con Zod antes de enviar a BD
      const validatedData = createMaterialSchema.parse(materialData);

      logger.info("Material validado correctamente", {
        name: validatedData.name,
      });

      const supabase = createClient();
      const { data, error } = await supabase
        .from("materials")
        .insert([validatedData as MaterialInsert])
        .select()
        .single();

      if (error) {
        logSupabaseError("createMaterial", error, {
          materialData: validatedData,
        });
        throw handleSupabaseError(error, "createMaterial");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.materials.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.lowStock(),
      });

      revalidateMaterialCache();
      revalidateDashboardCache();

      showSuccess(`Material "${data.name}" creado exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al crear material");
    },
  });
}

/**
 * Hook para actualizar un material existente
 * Incluye validación automática con Zod
 */
export function useUpdateMaterialMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: UpdateMaterialInput | MaterialUpdate;
    }) => {
      // Validar datos con Zod antes de enviar a BD
      const validatedUpdates = updateMaterialSchema.parse(updates);

      logger.info("Actualización de material validada", { materialId: id });

      const supabase = createClient();
      const { data, error } = await supabase
        .from("materials")
        .update(validatedUpdates as MaterialUpdate)
        .eq("id", id)
        .select()
        .single();

      if (error) {
        logSupabaseError("updateMaterial", error, {
          materialId: id,
          updates: validatedUpdates,
        });
        throw handleSupabaseError(error, "updateMaterial");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.materials.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.detail(data.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.lowStock(),
      });

      revalidateMaterialCache();
      revalidateDashboardCache();

      showSuccess(`Material "${data.name}" actualizado exitosamente`);
    },
    onError: (error) => {
      handleError(error, "Error al actualizar material");
    },
  });
}

/**
 * Hook para eliminar un material (soft delete)
 */
export function useDeleteMaterialMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (id: string) => {
      const supabase = createClient();

      const { data: material } = await supabase
        .from("materials")
        .select("name")
        .eq("id", id)
        .single();

      const { error } = await supabase
        .from("materials")
        .update({ is_active: false })
        .eq("id", id);

      if (error) {
        logSupabaseError("deleteMaterial", error, { materialId: id });
        throw handleSupabaseError(error, "deleteMaterial");
      }

      return { id, name: material?.name };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.materials.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.lowStock(),
      });

      revalidateMaterialCache();
      revalidateDashboardCache();

      showSuccess(
        `Material ${data.name ? `"${data.name}"` : ""} eliminado exitosamente`
      );
    },
    onError: (error) => {
      handleError(error, "Error al eliminar material");
    },
  });
}

/**
 * Hook para actualizar el stock de un material
 * Incluye validación automática con Zod
 */
export function useUpdateStockMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async ({ id, newStock }: UpdateStockInput) => {
      // Validar datos con Zod
      const validatedData = updateStockSchema.parse({ id, newStock });

      logger.info("Actualización de stock validada", {
        materialId: validatedData.id,
        newStock: validatedData.newStock,
      });

      const supabase = createClient();
      const { data, error } = await supabase
        .from("materials")
        .update({ current_stock: validatedData.newStock })
        .eq("id", validatedData.id)
        .select()
        .single();

      if (error) {
        logSupabaseError("updateStock", error, {
          materialId: validatedData.id,
          newStock: validatedData.newStock,
        });
        throw handleSupabaseError(error, "updateStock");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.materials.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.detail(data.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.materials.lowStock(),
      });

      revalidateMaterialCache();
      revalidateDashboardCache();

      showSuccess(
        `Stock de "${data.name}" actualizado a ${data.current_stock}`
      );
    },
    onError: (error) => {
      handleError(error, "Error al actualizar stock");
    },
  });
}
