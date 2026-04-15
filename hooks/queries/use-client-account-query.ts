import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";
import { logger } from "@/lib/logger";
import { useErrorHandler } from "@/hooks/use-error-handler";
import {
  revalidateClientCache,
  revalidateCashCache,
  revalidateDashboardCache,
} from "@/app/actions/revalidate";
import type { ClientAccountMovement } from "@/types/database";
import {
  createClientPaymentSchema,
  type CreateClientPayment,
} from "@/lib/validations/client-account.schema";

/**
 * Hook para obtener movimientos de cuenta corriente de un cliente
 */
export function useClientAccountMovementsQuery(
  clientId: string,
  currency?: "ARS" | "USD" | "ALL"
) {
  return useQuery({
    queryKey: queryKeys.clientAccountMovements(clientId, currency),
    queryFn: async () => {
      const supabase = createClient();

      logger.info("Obteniendo movimientos de cuenta corriente", {
        clientId,
        currency,
      });

      let query = supabase
        .from("client_account_movements")
        .select(
          `
          *,
          ticket:tickets(ticket_number),
          client:clients(first_name, last_name, business_name, person_type)
        `
        )
        .eq("client_id", clientId)
        .order("created_at", { ascending: false });

      // Filtrar por moneda si se especifica
      if (currency && currency !== "ALL") {
        query = query.eq("currency", currency);
      }

      const { data, error } = await query;

      if (error) {
        logger.error("Error al obtener movimientos de cuenta corriente", error);
        throw error;
      }

      logger.info("Movimientos obtenidos exitosamente", {
        count: data?.length || 0,
      });

      return (data || []) as ClientAccountMovement[];
    },
    enabled: !!clientId,
    // Siempre obtener datos frescos para cuenta corriente
    staleTime: 0, // Los datos siempre se consideran "stale"
    refetchOnMount: "always", // Siempre refetch al montar
    refetchOnWindowFocus: true,
  });
}

/**
 * Hook para registrar un pago manual del cliente
 */
export function useRegisterPaymentMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (paymentData: CreateClientPayment) => {
      // Validar datos con Zod
      const validatedData = createClientPaymentSchema.parse(paymentData);

      logger.info("Registrando pago de cliente", {
        clientId: validatedData.client_id,
        amount: validatedData.amount,
        currency: validatedData.currency,
      });

      const supabase = createClient();

      // Llamar a la función de PostgreSQL
      const { data, error } = await supabase.rpc("register_client_payment", {
        p_client_id: validatedData.client_id,
        p_currency: validatedData.currency,
        p_amount: validatedData.amount,
        p_description: validatedData.description,
        p_notes: validatedData.notes || null,
        p_created_by: validatedData.created_by || null,
      });

      if (error) {
        logger.error("Error al registrar pago", error);
        throw error;
      }

      logger.info("Pago registrado exitosamente", { movementId: data });

      return data;
    },
    onSuccess: (_, variables) => {
      // Invalidar queries relacionadas
      // Usar predicate para invalidar todas las queries de movimientos del cliente
      // sin importar el filtro de moneda
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === "client-account-movements" &&
          query.queryKey[1] === variables.client_id,
      });
      
      // Invalidar el resumen de cuenta corriente
      queryClient.invalidateQueries({
        queryKey: queryKeys.clientAccountSummary(variables.client_id),
      });
      
      // Invalidar el detalle del cliente
      queryClient.invalidateQueries({
        queryKey: queryKeys.client(variables.client_id),
      });
      
      // Invalidar la lista de clientes
      queryClient.invalidateQueries({
        queryKey: queryKeys.clients.all,
      });

      revalidateClientCache();
      revalidateCashCache();
      revalidateDashboardCache();

      showSuccess("Pago registrado exitosamente");
    },
    onError: (error: Error) => {
      logger.error("Error en mutación de pago", error);
      handleError(error, "Error al registrar el pago");
    },
  });
}

/**
 * Hook para obtener el resumen de cuenta corriente de un cliente
 */
export function useClientAccountSummaryQuery(clientId: string) {
  return useQuery({
    queryKey: queryKeys.clientAccountSummary(clientId),
    queryFn: async () => {
      const supabase = createClient();

      logger.info("Obteniendo resumen de cuenta corriente", { clientId });

      // Obtener datos del cliente
      const { data: client, error: clientError } = await supabase
        .from("clients")
        .select(
          "first_name, last_name, business_name, person_type"
        )
        .eq("id", clientId)
        .single();

      if (clientError) {
        logger.error("Error al obtener cliente", clientError);
        throw clientError;
      }

      // Calcular balance real desde los movimientos
      const { data: movements, error: movementsError } = await supabase
        .from("client_account_movements")
        .select("movement_type, amount, currency, balance_after, created_at")
        .eq("client_id", clientId)
        .order("created_at", { ascending: true }); // Orden cronológico

      if (movementsError) {
        logger.error("Error al obtener movimientos", movementsError);
        throw movementsError;
      }

      logger.info("Movimientos obtenidos para balance", {
        count: movements?.length || 0,
      });

      // Usar el balance_after del último movimiento por moneda como fuente de verdad
      let balanceARS = 0;
      let balanceUSD = 0;

      if (movements && movements.length > 0) {
        // Encontrar último movimiento por moneda
        const lastARSMovement = [...movements]
          .reverse()
          .find((m) => m.currency === "ARS");
        const lastUSDMovement = [...movements]
          .reverse()
          .find((m) => m.currency === "USD");

        balanceARS = lastARSMovement?.balance_after || 0;
        balanceUSD = lastUSDMovement?.balance_after || 0;
      }


      // Calcular el nombre del cliente
      const getClientDisplayName = (client: any) => {
        if (client.person_type === "persona_fisica") {
          return `${client.first_name || ""} ${client.last_name || ""}`.trim();
        }
        if (client.person_type === "persona_juridica") {
          return client.business_name || "";
        }
        return "Cliente Particular";
      };

      return {
        clientName: getClientDisplayName(client),
        balanceARS,
        balanceUSD,
      };
    },
    enabled: !!clientId,
    // Siempre obtener datos frescos para el balance
    staleTime: 0, // Los datos siempre se consideran "stale"
    refetchOnMount: "always", // Siempre refetch al montar
    refetchOnWindowFocus: true,
  });
}
