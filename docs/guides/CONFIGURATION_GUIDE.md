# 🔧 Guía del Sistema de Configuración

**Autor:** Sistema de Mejoras  
**Fecha:** 30 de Septiembre, 2025  
**Versión:** 1.0.0

---

## 📋 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Arquitectura](#arquitectura)
3. [Variables de Entorno](#variables-de-entorno)
4. [Uso del Sistema](#uso-del-sistema)
5. [Validación con Zod](#validación-con-zod)
6. [Feature Flags](#feature-flags)
7. [Mejores Prácticas](#mejores-prácticas)
8. [Troubleshooting](#troubleshooting)

---

## 🎯 Introducción

El sistema de configuración centralizado proporciona **validación type-safe** de todas las variables de entorno usando Zod. Esto previene errores en runtime y mejora significativamente la experiencia de desarrollo.

### Beneficios Principales

| Beneficio                       | Descripción                         |
| ------------------------------- | ----------------------------------- |
| ✅ **Type Safety**              | TypeScript conoce todos los valores |
| ✅ **Validación Temprana**      | Errores detectados al inicio        |
| ✅ **Documentación Automática** | El schema ES la documentación       |
| ✅ **Autocomplete**             | IDE sugiere valores válidos         |
| ✅ **Testing Fácil**            | Configuración mockeable             |
| ✅ **Seguridad**                | Previene variables indefinidas      |

---

## 🏗️ Arquitectura

### Estructura del Sistema

```
lib/
  └── config.ts          # ⭐ Configuración centralizada con Zod
      ├── envSchema      # Schema de validación
      ├── config         # Objeto de configuración validado
      ├── helpers        # isDevelopment, isProduction, etc.
      └── exports        # supabaseConfig, featureFlags, etc.

.env.example             # 📄 Plantilla de variables (en git)
.env.local               # 🔒 Valores reales (NO en git)
```

### Flujo de Validación

```
1. La app inicia
       ↓
2. lib/config.ts se carga
       ↓
3. Zod valida process.env contra envSchema
       ↓
4. ✅ Si pasa → config exportado
   ❌ Si falla → Error descriptivo + app no inicia
       ↓
5. Código usa `config` en lugar de `process.env`
```

---

## 🔐 Variables de Entorno

### Requeridas

Estas variables **DEBEN** estar presentes para que la app inicie:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Opcionales

Estas tienen valores por defecto pero pueden ser personalizadas:

```bash
# Desarrollo
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback

# Features
ENABLE_CONSOLE_LOGS=false
ENABLE_QUERY_DEVTOOLS=false

# Seguridad
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000
```

### Automáticas

Next.js configura automáticamente:

- `NODE_ENV` → `development` | `test` | `production`

---

## 💻 Uso del Sistema

### Configuración Básica

```typescript
// ✅ CORRECTO - Usar config centralizado
import { config } from "@/lib/config";

const supabaseUrl = config.NEXT_PUBLIC_SUPABASE_URL;
const isDevMode = config.NODE_ENV === "development";
```

```typescript
// ❌ INCORRECTO - Acceder directamente a process.env
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
```

### Helpers Disponibles

```typescript
import {
  isDevelopment, // Boolean: true en desarrollo
  isProduction, // Boolean: true en producción
  isTest, // Boolean: true en tests
  isSupabaseConfigured, // Boolean: true si Supabase está configurado
} from "@/lib/config";

if (isDevelopment) {
  console.log("Modo desarrollo activado");
}
```

### Configuraciones por Categoría

```typescript
import {
  supabaseConfig, // { url, anonKey, devRedirectUrl }
  featureFlags, // { enableConsoleLogs, enableQueryDevtools }
  securityConfig, // { rateLimitMaxRequests, rateLimitWindowMs }
} from "@/lib/config";

// Uso
const client = createBrowserClient(supabaseConfig.url, supabaseConfig.anonKey);

if (featureFlags.enableQueryDevtools) {
  // Mostrar DevTools
}
```

---

## 🛡️ Validación con Zod

### Schema Definido

```typescript
const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url("La URL de Supabase debe ser válida"),

  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  ENABLE_CONSOLE_LOGS: z
    .string()
    .transform((v) => v === "true")
    .optional()
    .default("false"),
});
```

### Tipos Inferidos

```typescript
// TypeScript conoce automáticamente los tipos
export type Config = z.infer<typeof envSchema>;

// config es de tipo Config
export const config: Config = validateEnv();
```

### Mensajes de Error

Si una variable es inválida:

```bash
❌ Error: Variables de entorno inválidas o faltantes

Detalles del error:
  - NEXT_PUBLIC_SUPABASE_URL: Required
  - NEXT_PUBLIC_SUPABASE_ANON_KEY: Required

💡 Solución: Revisa tu archivo .env.local y asegúrate de que
   todas las variables requeridas estén configuradas.
   Ver .env.example para referencia.
```

---

## 🎛️ Feature Flags

### Cómo Funcionan

Los feature flags permiten activar/desactivar funcionalidades sin cambiar código:

```bash
# .env.local
ENABLE_QUERY_DEVTOOLS=true   # Activar React Query DevTools
ENABLE_CONSOLE_LOGS=true     # Activar logs adicionales
```

```typescript
// components/query-provider.tsx
import { featureFlags, isDevelopment } from "@/lib/config";

{
  isDevelopment && featureFlags.enableQueryDevtools && (
    <ReactQueryDevtools initialIsOpen={false} />
  );
}
```

### Agregar Nuevos Feature Flags

1. **Actualizar el schema en `lib/config.ts`:**

```typescript
const envSchema = z.object({
  // ... existing config

  ENABLE_NEW_FEATURE: z
    .string()
    .transform((v) => v === "true")
    .optional()
    .default("false")
    .describe("Descripción del feature"),
});
```

2. **Exportar en featureFlags:**

```typescript
export const featureFlags = {
  enableConsoleLogs: config.ENABLE_CONSOLE_LOGS,
  enableQueryDevtools: config.ENABLE_QUERY_DEVTOOLS,
  enableNewFeature: config.ENABLE_NEW_FEATURE, // ✅ Nuevo
} as const;
```

3. **Documentar en `.env.example`:**

```bash
# Nuevo Feature
# ENABLE_NEW_FEATURE=false
```

4. **Usar en el código:**

```typescript
import { featureFlags } from "@/lib/config";

if (featureFlags.enableNewFeature) {
  // Lógica del nuevo feature
}
```

---

## 🎯 Mejores Prácticas

### ✅ DO's (Hacer)

```typescript
// ✅ Usar config centralizado
import { config, supabaseConfig } from "@/lib/config";

// ✅ Usar helpers de entorno
import { isDevelopment, isProduction } from "@/lib/config";

// ✅ Documentar nuevas variables en .env.example
// ✅ Validar todas las variables requeridas en el schema
// ✅ Usar tipos inferidos por Zod
```

### ❌ DON'Ts (No hacer)

```typescript
// ❌ NO acceder directamente a process.env
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

// ❌ NO usar process.env.NODE_ENV directamente
if (process.env.NODE_ENV === "development") {
}

// ❌ NO asumir que una variable existe sin validar
const apiKey = process.env.API_KEY!; // Peligroso

// ❌ NO hardcodear valores que deberían ser configurables
const maxRequests = 100; // Debería venir de config
```

---

## 🐛 Troubleshooting

### Problema: "Configuración inválida - La aplicación no puede iniciarse"

**Causa:** Variables requeridas faltantes o inválidas.

**Solución:**

```bash
1. Copiar .env.example a .env.local:
   cp .env.example .env.local

2. Completar los valores en .env.local

3. Reiniciar el servidor de desarrollo:
   npm run dev
```

### Problema: "Cannot find module '@/lib/config'"

**Causa:** Ruta de import incorrecta o config.ts no existe.

**Solución:**

```typescript
// Verificar que el import sea correcto
import { config } from "@/lib/config";

// Verificar que lib/config.ts existe
```

### Problema: Variables actualizadas no se reflejan

**Causa:** Next.js cachea las variables de entorno.

**Solución:**

```bash
# Reiniciar el servidor completamente
Ctrl+C
npm run dev
```

### Problema: "Module build failed: Circular dependency"

**Causa:** Ciclo de importación entre config.ts y otro archivo.

**Solución:**

```typescript
// NO importar config.ts desde archivos que config.ts importa
// Usar process.env directamente en esos casos específicos
```

---

## 📦 Archivos Creados

```
✅ lib/config.ts                          # Sistema de configuración
✅ .env.example                           # Plantilla de variables
✅ docs/guides/CONFIGURATION_GUIDE.md     # Esta documentación
```

## 🔄 Archivos Refactorizados

```
✅ lib/supabase.ts              # Usa supabaseConfig
✅ lib/supabase-server.ts       # Usa supabaseConfig
✅ middleware.ts                # Usa supabaseConfig + helpers
✅ components/auth-provider.tsx # Usa supabaseConfig
✅ components/query-provider.tsx # Usa featureFlags + isDevelopment
```

---

## 📚 Referencias

- [Zod Documentation](https://zod.dev/)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [TypeScript Type Inference](https://www.typescriptlang.org/docs/handbook/type-inference.html)

---

## 🎓 Resumen

- ✅ Todas las variables de entorno están **validadas con Zod**
- ✅ **Type safety** completo en toda la aplicación
- ✅ **Documentación automática** a través del schema
- ✅ **Mensajes de error claros** al faltar variables
- ✅ **Feature flags** para control de funcionalidades
- ✅ **Helpers** para detección de entorno
- ✅ **Configuración centralizada** en un solo lugar

El sistema está listo para **uso en producción** y facilita el **onboarding de nuevos desarrolladores**. 🚀
