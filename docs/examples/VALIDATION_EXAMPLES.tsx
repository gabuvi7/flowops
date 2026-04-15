/**
 * EJEMPLOS DE USO DEL SISTEMA DE VALIDACIÓN CON ZOD
 * 
 * Este archivo contiene ejemplos prácticos de cómo usar el sistema de validación
 * en diferentes escenarios comunes.
 */

import { useFormValidation, useZodForm } from "@/hooks/use-form-validation";
import {
  createClientSchema,
  createMaterialSchema,
  createTicketWithItemsSchema,
  createCashMovementSchema,
  type CreateClientInput,
} from "@/lib/validations";
import {
  useCreateClientMutation,
  useUpdateClientMutation,
} from "@/hooks/queries/use-clients-query";
import { useCreateMaterialMutation } from "@/hooks/queries/use-materials-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

// =========================================================================
// EJEMPLO 1: Formulario Simple con Validación Manual
// =========================================================================

export function ExampleSimpleForm() {
  const { validate, errors, getFieldError } = useFormValidation();
  const createClient = useCreateClientMutation();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const clientData = {
      name: formData.get("name") as string,
      client_type: formData.get("client_type") as "particular" | "empresa",
      email: formData.get("email") as string || null,
      phone: formData.get("phone") as string || null,
    };

    // Validar con Zod
    const result = validate(createClientSchema, clientData);

    if (!result.success) {
      toast.error("Por favor, corrige los errores del formulario");
      return;
    }

    // Datos ya validados y tipados correctamente
    await createClient.mutateAsync(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre *</Label>
        <Input
          id="name"
          name="name"
          placeholder="Juan Pérez"
          className={getFieldError("name") ? "border-red-500" : ""}
        />
        {getFieldError("name") && (
          <p className="text-sm text-red-500 mt-1">{getFieldError("name")}</p>
        )}
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="juan@example.com"
          className={getFieldError("email") ? "border-red-500" : ""}
        />
        {getFieldError("email") && (
          <p className="text-sm text-red-500 mt-1">{getFieldError("email")}</p>
        )}
      </div>

      <Button type="submit" disabled={createClient.isPending}>
        {createClient.isPending ? "Guardando..." : "Crear Cliente"}
      </Button>
    </form>
  );
}

// =========================================================================
// EJEMPLO 2: Validación en Tiempo Real (onChange)
// =========================================================================

export function ExampleRealTimeValidation() {
  const { validateField, errors, getFieldError, clearFieldError } =
    useFormValidation();
  const createMaterial = useCreateMaterialMutation();

  const handleFieldChange = (
    fieldName: string,
    value: unknown,
    fieldSchema: any
  ) => {
    // Limpiar error anterior si existe
    clearFieldError(fieldName);

    // Validar el campo con su schema específico
    validateField(fieldSchema, fieldName, value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // ... resto de la lógica
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre del Material *</Label>
        <Input
          id="name"
          name="name"
          onChange={(e) =>
            handleFieldChange(
              "name",
              e.target.value,
              createMaterialSchema.shape.name
            )
          }
          className={getFieldError("name") ? "border-red-500" : ""}
        />
        {getFieldError("name") && (
          <p className="text-sm text-red-500 mt-1">{getFieldError("name")}</p>
        )}
      </div>

      <div>
        <Label htmlFor="current_sale_price_ars">Precio de Venta (ARS) *</Label>
        <Input
          id="current_sale_price_ars"
          name="current_sale_price_ars"
          type="number"
          onChange={(e) =>
            handleFieldChange(
              "current_sale_price_ars",
              Number(e.target.value),
              createMaterialSchema.shape.current_sale_price_ars
            )
          }
          className={
            getFieldError("current_sale_price_ars") ? "border-red-500" : ""
          }
        />
        {getFieldError("current_sale_price_ars") && (
          <p className="text-sm text-red-500 mt-1">
            {getFieldError("current_sale_price_ars")}
          </p>
        )}
      </div>

      <Button type="submit" disabled={createMaterial.isPending}>
        Crear Material
      </Button>
    </form>
  );
}

// =========================================================================
// EJEMPLO 3: Usando useZodForm (Wrapper Simplificado)
// =========================================================================

export function ExampleZodFormHook() {
  const { createSubmitHandler, errors, getFieldError } = useZodForm(
    createClientSchema
  );
  const createClient = useCreateClientMutation();

  const onSubmit = createSubmitHandler(
    async (validatedData: CreateClientInput) => {
      // Datos ya validados automáticamente
      await createClient.mutateAsync(validatedData);
    },
    (errors) => {
      // Callback opcional cuando falla la validación
      console.log("Errores de validación:", errors);
    }
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const clientData = {
      name: formData.get("name") as string,
      client_type: formData.get("client_type") as "particular" | "empresa",
      email: formData.get("email") as string || null,
    };

    onSubmit(clientData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* ... campos del formulario ... */}
      <Button type="submit">Crear Cliente</Button>
    </form>
  );
}

// =========================================================================
// EJEMPLO 4: Validación con Datos Complejos (Boletas con Items)
// =========================================================================

export function ExampleComplexValidation() {
  const { validate, errors } = useFormValidation();

  const handleSubmit = async () => {
    const ticketData = {
      ticketData: {
        ticket_type: "ingreso" as const,
        client_id: "some-uuid",
        currency: "ARS" as const,
        subtotal: 1000,
        discount_percentage: 0,
        discount_amount: 0,
        total_amount: 1000,
        status: "pendiente" as const,
      },
      items: [
        {
          material_id: "material-uuid",
          quantity: 10,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 1000,
        },
      ],
    };

    // Validación automática de boleta + items + cálculos
    const result = validate(createTicketWithItemsSchema, ticketData);

    if (!result.success) {
      console.error("Errores de validación:", result.errors);
      toast.error("Los datos de la boleta no son válidos");
      return;
    }

    // El schema valida automáticamente:
    // - Que el subtotal coincida con la suma de items
    // - Que el total sea correcto (subtotal - descuento)
    // - Que cada item tenga cálculos correctos
    // - Que haya al menos 1 item

    console.log("Boleta válida:", result.data);
  };

  return <Button onClick={handleSubmit}>Crear Boleta</Button>;
}

// =========================================================================
// EJEMPLO 5: Validación Silent (Sin Mostrar Errores)
// =========================================================================

export function ExampleSilentValidation() {
  const { validateSilent } = useFormValidation();

  const checkIfValid = (data: unknown) => {
    // Validar sin modificar el estado de errores
    const result = validateSilent(createClientSchema, data);

    if (result.success) {
      console.log("✅ Datos válidos:", result.data);
      return true;
    } else {
      console.log("❌ Datos inválidos:", result.errors);
      return false;
    }
  };

  return (
    <div>
      <Button
        onClick={() =>
          checkIfValid({ name: "Juan", client_type: "particular" })
        }
      >
        Validar en Silencio
      </Button>
    </div>
  );
}

// =========================================================================
// EJEMPLO 6: Validación Incremental de Campos
// =========================================================================

export function ExampleIncrementalValidation() {
  const {
    validateField,
    errors,
    hasErrors,
    clearErrors,
    setFieldError,
  } = useFormValidation();

  const validateStep1 = () => {
    clearErrors();
    let isValid = true;

    // Validar nombre
    if (!validateField(createClientSchema.shape.name, "name", "Juan")) {
      isValid = false;
    }

    // Validar tipo de cliente
    if (
      !validateField(
        createClientSchema.shape.client_type,
        "client_type",
        "particular"
      )
    ) {
      isValid = false;
    }

    return isValid;
  };

  const validateStep2 = () => {
    // Validar email (opcional)
    const email = "juan@example.com";
    if (email) {
      validateField(createClientSchema.shape.email, "email", email);
    }

    return !hasErrors;
  };

  return (
    <div>
      <Button onClick={validateStep1}>Validar Paso 1</Button>
      <Button onClick={validateStep2}>Validar Paso 2</Button>
      {hasErrors && (
        <div className="text-red-500">
          {Object.entries(errors).map(([field, message]) => (
            <p key={field}>
              {field}: {message}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// EJEMPLO 7: Integración Directa con React Query Mutations
// =========================================================================

export function ExampleDirectMutationValidation() {
  const createClient = useCreateClientMutation();

  const handleSubmit = async () => {
    const clientData = {
      name: "Juan Pérez",
      client_type: "particular" as const,
      email: "juan@example.com",
    };

    // La validación ocurre automáticamente dentro del mutation hook
    // Si los datos son inválidos, se lanzará un ZodError
    // que será capturado por el error handler
    try {
      await createClient.mutateAsync(clientData);
      toast.success("Cliente creado exitosamente");
    } catch (error) {
      // El error ya fue manejado por useErrorHandler
      // pero puedes agregar lógica adicional aquí
      console.error("Error al crear cliente:", error);
    }
  };

  return (
    <Button onClick={handleSubmit} disabled={createClient.isPending}>
      {createClient.isPending ? "Creando..." : "Crear Cliente"}
    </Button>
  );
}

// =========================================================================
// EJEMPLO 8: Validación con Errores de Servidor
// =========================================================================

export function ExampleServerErrorValidation() {
  const { errors, setFieldError } = useFormValidation();
  const updateClient = useUpdateClientMutation();

  const handleSubmit = async (clientData: any) => {
    try {
      await updateClient.mutateAsync({
        id: "client-id",
        updates: clientData,
      });
    } catch (error: any) {
      // Si el servidor retorna errores de validación específicos,
      // puedes mapearlos a campos del formulario
      if (error.name === "ValidationError" && error.errors) {
        Object.entries(error.errors).forEach(([field, message]) => {
          setFieldError(field, message as string);
        });
      }
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      handleSubmit({/* datos */});
    }}>
      {/* formulario */}
      {errors.email && (
        <p className="text-red-500">Error del servidor: {errors.email}</p>
      )}
    </form>
  );
}

// =========================================================================
// RESUMEN DE PATRONES
// =========================================================================

/**
 * CUÁNDO USAR CADA ENFOQUE:
 * 
 * 1. useFormValidation() - Para control total y validación manual
 *    - Formularios complejos
 *    - Validación condicional
 *    - Necesitas control fino sobre errores
 * 
 * 2. useZodForm() - Para formularios simples con validación automática
 *    - Formularios estándar
 *    - Submit handler simplificado
 *    - Menos boilerplate
 * 
 * 3. Validación Directa en Mutations - Para flujos simples
 *    - Operaciones rápidas
 *    - No necesitas mostrar errores por campo
 *    - Confías en los toasts de error
 * 
 * 4. validateField() - Para validación en tiempo real
 *    - Feedback inmediato al usuario
 *    - Formularios con muchos campos
 *    - Mejor UX
 * 
 * 5. validateSilent() - Para validaciones intermedias
 *    - Habilitar/deshabilitar botones
 *    - Progreso de formularios multi-paso
 *    - No mostrar errores aún
 */
