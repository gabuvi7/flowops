# 🛡️ Guía Completa de Validación con Zod

Sistema de validación de datos integrado con Zod para el proyecto Prensadora Marquez.

---

## 📋 Tabla de Contenido

1. [Introducción](#introducción)
2. [Arquitectura](#arquitectura)
3. [Schemas de Validación](#schemas-de-validación)
4. [Hooks de Validación](#hooks-de-validación)
5. [Uso en Componentes](#uso-en-componentes)
6. [Integración con React Query](#integración-con-react-query)
7. [Validación de Formularios](#validación-de-formularios)
8. [Mensajes de Error](#mensajes-de-error)
9. [Best Practices](#best-practices)
10. [Testing](#testing)

---

## 🎯 Introducción

### ¿Qué es Zod?

[Zod](https://zod.dev/) es una biblioteca TypeScript-first de validación de schemas que permite:

- ✅ Validación de datos en runtime
- ✅ Inferencia automática de tipos TypeScript
- ✅ Mensajes de error personalizados en español
- ✅ Composición de schemas complejos
- ✅ Transformaciones y refinamientos

### ¿Por qué Validación?

1. **Seguridad**: Prevenir datos inválidos en la base de datos
2. **UX**: Feedback inmediato al usuario sobre errores
3. **Confiabilidad**: Garantizar integridad de datos
4. **Type Safety**: Tipos inferidos automáticamente

---

## 🏗️ Arquitectura

### Estructura de Archivos

```
lib/validations/
├── index.ts                    # Punto de entrada principal
├── client.schema.ts            # Schemas de clientes
├── material.schema.ts          # Schemas de materiales
├── ticket.schema.ts            # Schemas de boletas
└── cash-movement.schema.ts     # Schemas de movimientos de caja

hooks/
├── use-form-validation.ts      # Hook general de validación
└── queries/                    # Hooks con validación integrada
    ├── use-clients-query.ts
    ├── use-materials-query.ts
    ├── use-tickets-query.ts
    └── use-cash-movements-query.ts
```

### Flujo de Validación

```
Usuario ingresa datos
       ↓
Formulario captura input
       ↓
useFormValidation valida con Zod schema
       ↓
¿Válido?
  ├─ Sí  → Mutation hook valida nuevamente → Supabase
  └─ No  → Mostrar errores en UI
```

---

## 📦 Schemas de Validación

### 1. Clientes (client.schema.ts)

```typescript
import { createClientSchema, updateClientSchema } from "@/lib/validations";

// Crear cliente
const clientData = {
  name: "Juan Pérez",
  client_type: "particular",
  document_type: "DNI",
  document_number: "12345678",
  email: "juan@example.com",
  phone: "+5491112345678",
};

// Validar
const validClient = createClientSchema.parse(clientData);
```

**Validaciones incluidas:**

- ✅ Nombre: 3-100 caracteres
- ✅ Email: formato válido
- ✅ DNI: 8 dígitos
- ✅ CUIT: formato XX-XXXXXXXX-X
- ✅ Teléfono: 10-20 caracteres
- ✅ Comisión: 0-100%

### 2. Materiales (material.schema.ts)

```typescript
import { createMaterialSchema } from "@/lib/validations";

const materialData = {
  name: "Cobre",
  category: "Metales",
  unit: "kg",
  current_stock: 100,
  min_stock: 10,
  avg_purchase_price_ars: 500,
  current_sale_price_ars: 700,
  margin_percentage: 40,
};

const validMaterial = createMaterialSchema.parse(materialData);
```

**Validaciones incluidas:**

- ✅ Nombre: 2-100 caracteres
- ✅ Categoría: 2-50 caracteres
- ✅ Stock: no negativo
- ✅ Precios: no negativos
- ✅ Margen: 0-1000%
- ✅ Al menos un precio de compra > 0
- ✅ Al menos un precio de venta > 0

### 3. Boletas (ticket.schema.ts)

```typescript
import { createTicketWithItemsSchema } from "@/lib/validations";

const ticketData = {
  ticketData: {
    ticket_type: "ingreso",
    client_id: "uuid",
    currency: "ARS",
    subtotal: 1000,
    discount_amount: 0,
    total_amount: 1000,
    status: "pendiente",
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

const validTicket = createTicketWithItemsSchema.parse(ticketData);
```

**Validaciones incluidas:**

- ✅ Tipo: ingreso/egreso
- ✅ Moneda: ARS/USD
- ✅ Al menos 1 item
- ✅ Máximo 50 items
- ✅ Subtotal = suma de items
- ✅ Total = subtotal - descuento
- ✅ Cálculos de línea correctos

### 4. Movimientos de Caja (cash-movement.schema.ts)

```typescript
import { createCashMovementSchema } from "@/lib/validations";

const movementData = {
  movement_type: "ingreso",
  category: "Venta de material",
  currency: "ARS",
  amount: 1500.5,
  description: "Venta de cobre a cliente ABC",
};

const validMovement = createCashMovementSchema.parse(movementData);
```

**Validaciones incluidas:**

- ✅ Tipo: ingreso/egreso
- ✅ Categoría: predefinidas u otra
- ✅ Monto: positivo, max 2 decimales
- ✅ Descripción: 5-500 caracteres
- ✅ Moneda: ARS/USD

---

## 🎣 Hooks de Validación

### useFormValidation

Hook principal para manejar validación en formularios.

```typescript
import { useFormValidation } from "@/hooks/use-form-validation";
import { createClientSchema } from "@/lib/validations";

function MyForm() {
  const { validate, errors, getFieldError, clearErrors } = useFormValidation();

  const handleSubmit = (data: unknown) => {
    const result = validate(createClientSchema, data);

    if (!result.success) {
      // Errores disponibles en result.errors
      return;
    }

    // result.data está validado y tipado
    console.log(result.data.name); // TypeScript sabe que existe
  };
}
```

**API Completa:**

```typescript
const {
  // Validación
  validate, // Valida y actualiza estado de errores
  validateSilent, // Valida sin modificar estado
  validateField, // Valida un solo campo

  // Estado
  errors, // Record<string, string> de errores
  hasErrors, // boolean
  getFieldError, // (field: string) => string | undefined

  // Manipulación
  setFieldError, // (field, message) => void
  clearErrors, // () => void
  clearFieldError, // (field) => void
  showErrors, // Muestra toasts con errores
  toValidationError, // Convierte a ValidationError
} = useFormValidation();
```

### useZodForm

Wrapper simplificado para formularios.

```typescript
import { useZodForm } from "@/hooks/use-form-validation";
import { createClientSchema } from "@/lib/validations";

function MyForm() {
  const { createSubmitHandler, errors } = useZodForm(createClientSchema);

  const onSubmit = createSubmitHandler(
    async (validData) => {
      // Datos ya validados
      await createClient(validData);
    },
    (errors) => {
      // Callback opcional para errores
      console.log(errors);
    }
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(/* datos del formulario */);
      }}
    >
      {/* ... */}
    </form>
  );
}
```

---

## 💻 Uso en Componentes

### Ejemplo 1: Formulario Simple

```typescript
function CreateClientForm() {
  const { validate, errors, getFieldError } = useFormValidation();
  const createClient = useCreateClientMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      name: formData.get("name") as string,
      client_type: formData.get("client_type") as "particular" | "empresa",
      email: (formData.get("email") as string) || null,
    };

    const result = validate(createClientSchema, data);

    if (!result.success) {
      toast.error("Por favor, corrige los errores");
      return;
    }

    await createClient.mutateAsync(result.data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <Label>Nombre</Label>
        <Input name="name" />
        {getFieldError("name") && (
          <p className="text-red-500 text-sm">{getFieldError("name")}</p>
        )}
      </div>

      <Button type="submit" disabled={createClient.isPending}>
        Crear Cliente
      </Button>
    </form>
  );
}
```

### Ejemplo 2: Validación en Tiempo Real

```typescript
function CreateMaterialForm() {
  const { validateField, errors } = useFormValidation();

  const handleFieldChange = (field: string, value: unknown, schema: any) => {
    validateField(schema, field, value);
  };

  return (
    <form>
      <Input
        name="name"
        onChange={(e) =>
          handleFieldChange(
            "name",
            e.target.value,
            createMaterialSchema.shape.name
          )
        }
      />
      {errors.name && <span className="error">{errors.name}</span>}
    </form>
  );
}
```

### Ejemplo 3: Formulario Multi-Paso

```typescript
function MultiStepForm() {
  const { validateSilent, validate } = useFormValidation();
  const [step, setStep] = useState(1);

  const canProceedToStep2 = () => {
    const step1Data = { name: "...", client_type: "..." };
    const result = validateSilent(step1Schema, step1Data);
    return result.success;
  };

  const handleFinalSubmit = () => {
    const allData = {
      /* todos los pasos */
    };
    const result = validate(fullSchema, allData);

    if (result.success) {
      // Enviar datos
    }
  };

  return (
    <div>
      {step === 1 && <Step1Form />}
      {step === 2 && <Step2Form />}

      <Button onClick={() => canProceedToStep2() && setStep(2)}>
        Siguiente
      </Button>
    </div>
  );
}
```

---

## 🔄 Integración con React Query

### Validación Automática en Mutations

Todos los mutation hooks tienen validación integrada:

```typescript
const createClient = useCreateClientMutation();

// La validación ocurre automáticamente
await createClient.mutateAsync({
  name: "Juan", // ✅ Se valida con Zod
  client_type: "particular",
  email: "invalid-email", // ❌ Lanza ValidationError
});
```

**Ventajas:**

1. **Capa Extra de Seguridad**: Valida antes de enviar a BD
2. **Errores Tipados**: Capturados por error handler
3. **Sin Código Extra**: Transparente para el desarrollador
4. **Logging Automático**: Se registran datos validados

### Extender Validación en Hooks

```typescript
export function useCreateClientMutation() {
  const queryClient = useQueryClient();
  const { showSuccess, handleError } = useErrorHandler();

  return useMutation({
    mutationFn: async (clientData: CreateClientInput | ClientInsert) => {
      // 1. Validar con Zod
      const validatedData = createClientSchema.parse(clientData);

      // 2. Log de validación exitosa
      logger.info("Cliente validado", { name: validatedData.name });

      // 3. Enviar a Supabase
      const { data, error } = await supabase
        .from("clients")
        .insert([validatedData as ClientInsert])
        .select()
        .single();

      if (error) {
        logSupabaseError("createClient", error);
        throw handleSupabaseError(error, "createClient");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients });
      showSuccess(`Cliente "${data.name}" creado`);
    },
    onError: (error) => {
      handleError(error, "Error al crear cliente");
    },
  });
}
```

---

## 📝 Validación de Formularios

### Patrón Recomendado

```typescript
function Form() {
  const { validate, errors, getFieldError } = useFormValidation();
  const mutation = useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Capturar datos del formulario
    const data = collectFormData(e.currentTarget);

    // 2. Validar localmente
    const result = validate(schema, data);
    if (!result.success) {
      toast.error("Corrige los errores del formulario");
      return;
    }

    // 3. Enviar datos validados
    try {
      await mutation.mutateAsync(result.data);
      toast.success("Operación exitosa");
    } catch (error) {
      // Error ya manejado por error handler
    }
  };

  return <form onSubmit={handleSubmit}>{/* campos con errores */}</form>;
}
```

### Integración con React Hook Form

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClientSchema } from "@/lib/validations";

function FormWithRHF() {
  const form = useForm({
    resolver: zodResolver(createClientSchema),
    defaultValues: {
      name: "",
      client_type: "particular",
    },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    // data ya está validado por Zod
    await createClient.mutateAsync(data);
  });

  return (
    <form onSubmit={onSubmit}>
      <input {...form.register("name")} />
      {form.formState.errors.name && (
        <span>{form.formState.errors.name.message}</span>
      )}
    </form>
  );
}
```

---

## 💬 Mensajes de Error

### Mensajes Personalizados

Todos los schemas tienen mensajes en español:

```typescript
z.string().min(3, "El nombre debe tener al menos 3 caracteres");
z.string().email("Email inválido");
z.number().positive("El monto debe ser mayor a 0");
```

### Mapeo de Errores

```typescript
const errorMessages = {
  invalid_type_error: "Tipo de dato inválido",
  required_error: "Este campo es requerido",
  invalid_string: "Texto inválido",
};

z.string({
  errorMap: (issue, ctx) => {
    return { message: errorMessages[issue.code] || ctx.defaultError };
  },
});
```

### Errores Compuestos

Para validaciones complejas con `.refine()`:

```typescript
createMaterialSchema.refine(
  (data) => data.avg_purchase_price_ars > 0 || data.avg_purchase_price_usd > 0,
  {
    message: "Debe especificar al menos un precio de compra (ARS o USD)",
    path: ["avg_purchase_price_ars"], // Campo donde se muestra el error
  }
);
```

---

## ✅ Best Practices

### 1. Validar en Múltiples Capas

```typescript
// ✅ BUENO: Validación en UI + Backend
const result = validate(schema, data); // UI
if (result.success) {
  await mutation.mutateAsync(result.data); // Backend valida nuevamente
}

// ❌ MALO: Solo validación en UI
await mutation.mutateAsync(dataFromForm); // Sin validación previa
```

### 2. Usar Tipos Inferidos

```typescript
// ✅ BUENO: Tipo inferido del schema
type ClientInput = z.infer<typeof createClientSchema>;

// ❌ MALO: Duplicar tipos manualmente
interface ClientInput {
  name: string;
  client_type: "particular" | "empresa";
  // ...
}
```

### 3. Schemas Reutilizables

```typescript
// ✅ BUENO: Schema base + extensiones
const baseClientSchema = z.object({ name: z.string() /* ... */ });
const createClientSchema = baseClientSchema;
const updateClientSchema = baseClientSchema.partial();

// ❌ MALO: Duplicar schemas completos
const createClientSchema = z.object({
  /* campos */
});
const updateClientSchema = z.object({
  /* mismos campos */
});
```

### 4. Validación Progresiva

```typescript
// ✅ BUENO: Validar mientras el usuario escribe
<Input onChange={(e) => validateField("name", e.target.value, schema)} />

// ❌ MALO: Solo validar al submit
<Input /> // Sin feedback hasta enviar formulario
```

### 5. Mensajes Claros

```typescript
// ✅ BUENO: Mensaje específico
z.string().min(3, "El nombre debe tener al menos 3 caracteres");

// ❌ MALO: Mensaje genérico
z.string().min(3, "Inválido");
```

---

## 🧪 Testing

### Testar Schemas

```typescript
import { createClientSchema } from "@/lib/validations";

describe("createClientSchema", () => {
  it("valida cliente válido", () => {
    const validClient = {
      name: "Juan Pérez",
      client_type: "particular" as const,
      email: "juan@example.com",
    };

    expect(() => createClientSchema.parse(validClient)).not.toThrow();
  });

  it("rechaza email inválido", () => {
    const invalidClient = {
      name: "Juan",
      client_type: "particular" as const,
      email: "invalid-email",
    };

    expect(() => createClientSchema.parse(invalidClient)).toThrow();
  });

  it("rechaza nombre corto", () => {
    const invalidClient = {
      name: "AB", // Menos de 3 caracteres
      client_type: "particular" as const,
    };

    const result = createClientSchema.safeParse(invalidClient);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].message).toContain("al menos 3 caracteres");
    }
  });
});
```

### Testar Hooks de Validación

```typescript
import { renderHook, act } from "@testing-library/react";
import { useFormValidation } from "@/hooks/use-form-validation";

describe("useFormValidation", () => {
  it("valida datos correctos", () => {
    const { result } = renderHook(() => useFormValidation());

    act(() => {
      const validationResult = result.current.validate(createClientSchema, {
        name: "Juan",
        client_type: "particular",
      });

      expect(validationResult.success).toBe(true);
    });
  });

  it("establece errores para datos inválidos", () => {
    const { result } = renderHook(() => useFormValidation());

    act(() => {
      result.current.validate(
        createClientSchema,
        { name: "A" } // Nombre muy corto
      );
    });

    expect(result.current.hasErrors).toBe(true);
    expect(result.current.getFieldError("name")).toBeTruthy();
  });
});
```

---

## 📊 Resumen

### Cobertura de Validación

| Recurso     | Schemas | Validaciones | Estado      |
| ----------- | ------- | ------------ | ----------- |
| Clientes    | 3       | 8            | ✅ Completo |
| Materiales  | 3       | 12           | ✅ Completo |
| Boletas     | 4       | 15+          | ✅ Completo |
| Movimientos | 4       | 8            | ✅ Completo |

### Beneficios Implementados

- ✅ Validación en runtime
- ✅ Type safety con TypeScript
- ✅ Mensajes en español
- ✅ Integración con React Query
- ✅ Hooks reutilizables
- ✅ Validación en capas
- ✅ Logging automático
- ✅ Error handling integrado

---

## 📚 Referencias

- [Documentación oficial de Zod](https://zod.dev/)
- [React Hook Form + Zod](https://react-hook-form.com/get-started#SchemaValidation)
- [TypeScript Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)

---

**Guía creada:** 30 de Septiembre, 2025  
**Última actualización:** 30 de Septiembre, 2025  
**Versión:** 1.0.0
