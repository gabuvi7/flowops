/**
 * EJEMPLOS DE USO DEL SISTEMA DE MANEJO DE ERRORES
 *
 * Este archivo contiene ejemplos prácticos de cómo usar el nuevo sistema
 * de manejo de errores en diferentes escenarios.
 */

"use client";

import { useState } from "react";
import { useErrorHandler } from "@/hooks/use-error-handler";
import { useClientsQuery } from "@/hooks/queries/use-clients-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { ValidationError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";

// ============================================
// EJEMPLO 1: Componente con manejo de errores básico
// ============================================

export function Example1_BasicErrorHandling() {
  const { handleError, showSuccess } = useErrorHandler();
  const { data: clients, isLoading: loading } = useClientsQuery();
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // NOTA: Este es un ejemplo simplificado
      // Para la implementación completa con validación Zod,
      // ver VALIDATION_EXAMPLES.tsx

      // Simular creación (en producción usar useCreateClientMutation)
      showSuccess("Cliente creado exitosamente");
      setName("");
    } catch (error) {
      // Errores inesperados
      handleError(error, "Error inesperado");
    }
  };

  return (
    <div>
      <p className="text-sm text-muted-foreground mb-4">
        💡 Este ejemplo muestra el manejo básico de errores. Para validación
        completa con Zod, ver VALIDATION_EXAMPLES.tsx
      </p>
      <form onSubmit={handleSubmit}>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre del cliente"
        />
        <Button type="submit" disabled={loading}>
          Crear Cliente
        </Button>
      </form>

      <div className="mt-4">
        <h3>Clientes cargados:</h3>
        {loading && <p>Cargando...</p>}
        {clients?.slice(0, 3).map((client: any) => (
          <div key={client.id}>{client.name}</div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// EJEMPLO 2: Con validación Zod
// ============================================

const clientSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  email: z.string().email("Email inválido").optional(),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, "Teléfono inválido")
    .optional(),
});

export function Example2_WithValidation() {
  const { handleError, showSuccess } = useErrorHandler();
  const { createClient } = useClients();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // 1. Validar datos del formulario
      const validated = clientSchema.parse(formData);

      // 2. Enviar a la BD
      const result = await createClient({
        ...validated,
        client_type: "particular",
      });

      if (result.error) {
        handleError(result.error, "Error al crear cliente");
        return;
      }

      showSuccess("Cliente creado exitosamente");

      // 3. Log del evento de negocio
      logger.event("client_created", {
        clientId: result.data?.id,
        clientType: "particular",
      });

      // Reset form
      setFormData({ name: "", email: "", phone: "" });
    } catch (error) {
      // Zod lanzará un ZodError si la validación falla
      if (error instanceof z.ZodError) {
        const firstError = error.errors[0];
        handleError(
          new ValidationError(firstError.message),
          "Error de validación"
        );
        return;
      }

      handleError(error, "Error al crear cliente");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Nombre"
      />
      <Input
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
        type="email"
      />
      <Input
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        placeholder="Teléfono"
      />
      <Button type="submit">Crear Cliente</Button>
    </form>
  );
}

// ============================================
// EJEMPLO 3: Con wrapper de error handling
// ============================================

export function Example3_WithWrapper() {
  const { withErrorHandling, showSuccess } = useErrorHandler();
  const { createClient } = useClients();

  // El wrapper maneja automáticamente los errores
  const handleCreateClient = withErrorHandling(
    async (name: string) => {
      const result = await createClient({
        name,
        client_type: "particular",
      });

      if (result.error) {
        throw new Error(result.error);
      }

      showSuccess("Cliente creado exitosamente");
      logger.event("client_created", { name });

      return result.data;
    },
    "Error al crear cliente" // Contexto del error
  );

  return (
    <Button onClick={() => handleCreateClient("Juan Pérez")}>
      Crear Cliente
    </Button>
  );
}

// ============================================
// EJEMPLO 4: Loading states y error recovery
// ============================================

export function Example4_LoadingAndRecovery() {
  const { handleError, showSuccess } = useErrorHandler();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOperation = async () => {
    setLoading(true);
    setError(null);

    try {
      // Operación que puede fallar
      await someAsyncOperation();

      showSuccess("Operación completada");
    } catch (err) {
      // Guardar el error en el estado local
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);

      // También notificar al usuario
      handleError(err, "Error en operación");
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    handleOperation();
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (error) {
    return (
      <div>
        <p className="text-destructive">{error}</p>
        <Button onClick={handleRetry}>Reintentar</Button>
      </div>
    );
  }

  return <Button onClick={handleOperation}>Ejecutar Operación</Button>;
}

// ============================================
// EJEMPLO 5: Manejo de errores en efectos
// ============================================

export function Example5_ErrorsInEffects() {
  const { handleError } = useErrorHandler();
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/data");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const json = await response.json();
        setData(json);
      } catch (error) {
        handleError(error, "Error al cargar datos");
      }
    };

    fetchData();
  }, [handleError]); // handleError es estable, no causará re-renders

  return <div>{/* Render data */}</div>;
}

// ============================================
// EJEMPLO 6: Logging estratégico
// ============================================

export function Example6_StrategicLogging() {
  const { handleError, showSuccess } = useErrorHandler();

  const handleComplexOperation = async (ticketData: any) => {
    // Log inicio de operación
    logger.info("Iniciando creación de boleta", {
      ticketType: ticketData.type,
      amount: ticketData.total,
    });

    try {
      // Operación 1
      logger.debug("Validando datos de boleta");
      const validated = validateTicket(ticketData);

      // Operación 2
      logger.debug("Generando número de boleta");
      const ticketNumber = await generateTicketNumber(validated.type);

      // Operación 3
      logger.debug("Guardando en base de datos");
      const result = await saveTicket({ ...validated, ticketNumber });

      // Log de éxito con métricas
      logger.info("Boleta creada exitosamente", {
        ticketId: result.id,
        ticketNumber: result.ticketNumber,
        processingTime: Date.now(),
      });

      // Event tracking para analytics
      logger.event("ticket_created", {
        type: validated.type,
        amount: validated.total,
        currency: validated.currency,
      });

      showSuccess("Boleta creada exitosamente");
      return result;
    } catch (error) {
      // Log del error con contexto completo
      logger.error("Error al crear boleta", {
        error,
        ticketData,
        step: "creation",
      });

      handleError(error, "Error al crear boleta");
      return null;
    }
  };

  return (
    <Button
      onClick={() => handleComplexOperation({ type: "ingreso", total: 1000 })}
    >
      Crear Boleta
    </Button>
  );
}

// ============================================
// Funciones auxiliares para los ejemplos
// ============================================

async function someAsyncOperation() {
  return new Promise((resolve) => setTimeout(resolve, 1000));
}

function validateTicket(data: any) {
  return data; // Implementar validación real
}

async function generateTicketNumber(type: string) {
  return `${type}-001`; // Implementar generación real
}

async function saveTicket(data: any) {
  return { id: "123", ...data }; // Implementar guardado real
}
