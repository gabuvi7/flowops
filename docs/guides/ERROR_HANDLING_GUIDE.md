# 🛡️ Guía de Manejo de Errores

Esta guía documenta el sistema centralizado de manejo de errores implementado en la aplicación.

## 📚 Tabla de Contenidos

1. [Arquitectura](#arquitectura)
2. [Componentes del Sistema](#componentes-del-sistema)
3. [Uso en Componentes](#uso-en-componentes)
4. [Uso en Hooks](#uso-en-hooks)
5. [Tipos de Errores](#tipos-de-errores)
6. [Best Practices](#best-practices)

---

## Arquitectura

```
┌─────────────────────────────────────────────┐
│           Error Boundaries (Next.js)         │
│  - app/error.tsx (rutas específicas)        │
│  - app/global-error.tsx (errores críticos)  │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│          Error Handler (lib/)                │
│  - logger.ts (logging centralizado)         │
│  - error-handler.ts (tipos y utilidades)    │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│      Hooks y Componentes                     │
│  - use-error-handler.ts                     │
│  - Componentes UI con manejo de errores     │
└─────────────────────────────────────────────┘
```

---

## Componentes del Sistema

### 1. Error Boundaries

Next.js proporciona boundaries especiales:

- **`app/error.tsx`**: Captura errores en rutas específicas
- **`app/global-error.tsx`**: Captura errores críticos de toda la app

### 2. Logger Service (`lib/logger.ts`)

Servicio centralizado de logging con niveles:

```typescript
logger.debug("Mensaje de debug"); // Solo en desarrollo
logger.info("Mensaje informativo"); // Todos los ambientes
logger.warn("Advertencia"); // Todos los ambientes
logger.error("Error"); // Siempre se registra
logger.event("evento_negocio", { prop: "value" }); // Analytics
```

### 3. Error Handler (`lib/error-handler.ts`)

Tipos de errores personalizados:

```typescript
// Errores de validación
new ValidationError("Datos inválidos", { email: "Email inválido" });

// Errores de autenticación
new AuthenticationError("Sesión expirada");

// Errores de autorización
new AuthorizationError("Sin permisos");

// Errores de recursos no encontrados
new NotFoundError("Cliente");

// Errores de base de datos
new DatabaseError("Error en query");
```

---

## Uso en Componentes

### Ejemplo Básico

```typescript
"use client";

import { useErrorHandler } from "@/hooks/use-error-handler";
import { useClients } from "@/hooks/use-clients";

export function ClientList() {
  const { handleError, showSuccess } = useErrorHandler();
  const { clients, createClient } = useClients();

  const handleSubmit = async (data: ClientFormData) => {
    try {
      const result = await createClient(data);

      if (result.error) {
        handleError(result.error, "Error al crear cliente");
        return;
      }

      showSuccess("Cliente creado exitosamente");
    } catch (error) {
      handleError(error, "Error inesperado al crear cliente");
    }
  };

  return (
    // ... JSX
  );
}
```

### Con Wrapper de Error Handling

```typescript
export function ClientList() {
  const { withErrorHandling, showSuccess } = useErrorHandler();
  const { createClient } = useClients();

  const handleSubmit = withErrorHandling(async (data: ClientFormData) => {
    const result = await createClient(data);
    showSuccess("Cliente creado exitosamente");
    return result;
  }, "Error al crear cliente");

  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
}
```

### En Formularios

```typescript
import { useFormErrorHandler } from "@/hooks/use-error-handler";

export function ClientForm() {
  const { handleFormError } = useFormErrorHandler();

  const onSubmit = async (data: FormData) => {
    try {
      // Validar con Zod
      const validated = clientSchema.parse(data);

      // Enviar a API
      await createClient(validated);
    } catch (error) {
      // Maneja errores de validación y de API
      handleFormError(error);
    }
  };

  return (
    // ... form JSX
  );
}
```

---

## Uso en Hooks

### Hook Refactorizado con Error Handling

```typescript
import { handleSupabaseError } from "@/lib/error-handler";
import { logSupabaseError } from "@/lib/logger";

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("clients").select("*");

      if (error) throw error;
      setClients(data || []);
    } catch (err) {
      // Log el error con contexto
      logSupabaseError("fetchClients", err);

      // Convertir a AppError y obtener mensaje user-friendly
      const appError = handleSupabaseError(err, "fetchClients");
      setError(appError.message);
    } finally {
      setLoading(false);
    }
  };

  return { clients, loading, error, fetchClients };
}
```

### Con Retry Logic

```typescript
import { withRetry } from "@/lib/error-handler";

export function useClients() {
  const fetchClientsWithRetry = async () => {
    return withRetry(
      async () => {
        const { data, error } = await supabase.from("clients").select("*");

        if (error) throw error;
        return data;
      },
      3, // 3 intentos
      1000 // 1 segundo de delay
    );
  };
}
```

---

## Tipos de Errores

### 1. ValidationError (400)

```typescript
// En validación de formularios
try {
  const validated = schema.parse(formData);
} catch (error) {
  if (error instanceof z.ZodError) {
    throw new ValidationError("Datos inválidos", {
      email: error.flatten().fieldErrors.email?.[0],
      // ... otros campos
    });
  }
}
```

### 2. AuthenticationError (401)

```typescript
// En middleware o auth checks
const user = await getCurrentUser();
if (!user) {
  throw new AuthenticationError("Debes iniciar sesión");
}
```

### 3. AuthorizationError (403)

```typescript
// En checks de permisos
if (user.role !== "Administrador") {
  throw new AuthorizationError(
    "Solo administradores pueden realizar esta acción"
  );
}
```

### 4. NotFoundError (404)

```typescript
// Cuando un recurso no existe
const client = await getClient(id);
if (!client) {
  throw new NotFoundError("Cliente");
}
```

### 5. DatabaseError (500)

```typescript
// En operaciones de BD complejas
try {
  await complexDatabaseOperation();
} catch (error) {
  throw new DatabaseError("Error al procesar transacción", error);
}
```

---

## Best Practices

### ✅ DO

1. **Siempre usa el logger en lugar de console.log**

   ```typescript
   logger.info("Usuario creado", { userId: user.id });
   ```

2. **Proporciona contexto en los errores**

   ```typescript
   logSupabaseError("createTicket", error, {
     ticketData,
     userId: currentUser.id,
   });
   ```

3. **Usa AppErrors para errores conocidos**

   ```typescript
   if (stock < minStock) {
     throw new ValidationError("Stock insuficiente");
   }
   ```

4. **Maneja errores en el nivel correcto**

   ```typescript
   // En el hook
   catch (err) {
     const appError = handleSupabaseError(err);
     setError(appError.message);
   }

   // En el componente
   catch (err) {
     handleError(err, "Error al guardar");
   }
   ```

5. **Muestra feedback al usuario**

   ```typescript
   const { showSuccess, handleError } = useErrorHandler();

   try {
     await saveData();
     showSuccess("Guardado exitosamente");
   } catch (err) {
     handleError(err);
   }
   ```

### ❌ DON'T

1. **No uses console.log/error en producción**

   ```typescript
   // ❌ Mal
   console.log("Usuario:", user);

   // ✅ Bien
   logger.info("Usuario cargado", { userId: user.id });
   ```

2. **No ignores errores silenciosamente**

   ```typescript
   // ❌ Mal
   try {
     await operation();
   } catch (err) {
     // Ignorado
   }

   // ✅ Bien
   try {
     await operation();
   } catch (err) {
     logger.error("Operación falló", err);
     throw err; // o manejar apropiadamente
   }
   ```

3. **No muestres stack traces en producción**

   ```typescript
   // ❌ Mal
   toast.error(error.stack);

   // ✅ Bien
   handleError(error); // Usa getUserFriendlyMessage
   ```

4. **No hagas throw de strings**

   ```typescript
   // ❌ Mal
   throw "Error al guardar";

   // ✅ Bien
   throw new AppError("Error al guardar", "SAVE_ERROR");
   ```

5. **No expongas información sensible**

   ```typescript
   // ❌ Mal
   logger.error("Error SQL", {
     query: sqlQuery,
     password: user.password,
   });

   // ✅ Bien
   logger.error("Error SQL", {
     operation: "updateUser",
     userId: user.id,
   });
   ```

---

## Integración con Servicios Externos

### Sentry (Recomendado para Producción)

```typescript
// lib/logger.ts
private sendToExternalService(entry: LogEntry): void {
  if (!this.isProduction) return;

  if (typeof window !== "undefined" && window.Sentry) {
    if (entry.level === 'error') {
      window.Sentry.captureException(new Error(entry.message), {
        extra: entry.data,
        level: entry.level,
      });
    }
  }
}
```

### Google Analytics (Para Events)

```typescript
// lib/logger.ts
private sendToAnalytics(eventName: string, properties?: Record<string, any>): void {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag('event', eventName, properties);
  }
}
```

---

## Testing

### Test de Error Handling

```typescript
import { describe, it, expect, vi } from "vitest";
import { handleSupabaseError } from "@/lib/error-handler";

describe("Error Handler", () => {
  it("should convert Supabase auth error to AuthenticationError", () => {
    const supabaseError = { message: "JWT expired" };
    const appError = handleSupabaseError(supabaseError);

    expect(appError).toBeInstanceOf(AuthenticationError);
    expect(appError.statusCode).toBe(401);
  });
});
```

---

## Checklist de Implementación

- [x] Error boundaries creados (error.tsx, global-error.tsx)
- [x] Logger service implementado
- [x] Error handler con tipos personalizados
- [x] useErrorHandler hook creado
- [x] Console.logs removidos del código
- [x] Hooks refactorizados con nuevo sistema
- [ ] Tests unitarios de error handling
- [ ] Integración con Sentry (opcional)
- [ ] Documentación de equipo completada

---

## Soporte

Para dudas o mejoras al sistema de errores, contactar al equipo de desarrollo.
