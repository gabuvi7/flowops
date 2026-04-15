# 📚 Documentación del Proyecto - Prensadora Marquez

Bienvenido a la documentación técnica del sistema de gestión de Prensadora Marquez.

## 📂 Estructura de Documentación

```
docs/
├── README.md                                    # Este archivo - Índice principal
├── TODO.md                                   📋 # Lista de tareas y roadmap
├── guides/                                      # Guías técnicas detalladas
│   ├── ERROR_HANDLING_GUIDE.md                 # Sistema de manejo de errores
│   ├── REACT_QUERY_GUIDE.md                    # Guía de React Query
│   ├── VALIDATION_GUIDE.md                     # Validación con Zod
│   ├── CONFIGURATION_GUIDE.md                  # Variables de entorno
│   ├── BUSINESS_LOGIC_SERVICES_GUIDE.md        # Servicios de lógica de negocio
│   ├── USER_CREATION_GUIDE.md            ⭐     # Creación de usuarios con Auth
│   ├── PERMISSIONS_GUIDE.md              🔐     # Sistema RBAC
│   ├── CLIENT_TYPES_GUIDE.md             📋     # Tipos de clientes y terminología
│   ├── CLIENT_ACCOUNT_GUIDE.md           💳     # Sistema de cuenta corriente
│   ├── CLIENT_ACCOUNT_LOGIC.md           📖     # Lógica detallada de cuenta corriente
│   ├── CUENTA_CORRIENTE_VS_CAJA.md       🔄     # Diferencias y relación entre ambos
│   ├── DARK_THEME_IMPROVEMENTS.md        🌙     # Mejoras de tema oscuro v2.0
│   ├── COMPONENT_ARCHITECTURE.md         🏗️     # Arquitectura de componentes
│   ├── SUPABASE_AUTH_SETUP.md            🔑     # Setup de autenticación
│   └── CASH_HISTORICAL_EXPORT.md         🔴     # PENDIENTE: Export histórico
├── features/                                    # Documentación de features
│   ├── DISCOUNT_SYSTEM_REFACTOR.md       💰     # Sistema de descuentos global
│   ├── TICKET_FORM_UI_IMPROVEMENTS.md    🎨     # Mejoras de UI en formularios
│   ├── TOOLTIPS_IMPLEMENTATION.md        💬     # Tooltips en acciones
│   └── CUENTA_CORRIENTE_MODAL_BOLETA.md  🎫     # Modal de detalle de boleta
├── examples/                                    # Ejemplos de código
│   ├── EXAMPLE_USAGE.tsx                       # Ejemplos de manejo de errores
│   └── VALIDATION_EXAMPLES.tsx                 # Ejemplos de validación Zod
└── changelogs/                                  # Registro de cambios
    ├── CHANGELOG_ERROR_HANDLING.md             # Changelog de manejo de errores
    ├── CHANGELOG_REACT_QUERY.md                # Changelog de React Query
    ├── CHANGELOG_VALIDATION.md                 # Changelog de validación
    ├── CHANGELOG_CONFIGURATION.md              # Changelog de configuración
    ├── CHANGELOG_BUSINESS_LOGIC.md             # Changelog de servicios
    ├── DASHBOARD_REFACTORING.md                # Refactoring Dashboard
    ├── TICKETS_REFACTORING.md                  # Refactoring Tickets
    └── CASH_REFACTORING.md                     # Refactoring Cash
```

---

## 🎯 Guías Técnicas

### 1. [Guía de Manejo de Errores](./guides/ERROR_HANDLING_GUIDE.md)

**Descripción:** Sistema centralizado de manejo de errores con error boundaries, logging estructurado y notificaciones toast.

**Contenido:**

- ✅ Arquitectura del sistema
- ✅ Error Boundaries (Next.js 14)
- ✅ Logger Service (5 niveles)
- ✅ Error Handler con tipos personalizados
- ✅ Hooks para componentes
- ✅ Best practices y anti-patterns
- ✅ Ejemplos de uso

**Cuándo consultar:**

- Al implementar manejo de errores en componentes
- Al crear nuevos hooks de datos
- Al integrar con servicios externos
- Al hacer debugging

---

### 2. [Guía de React Query](./guides/REACT_QUERY_GUIDE.md)

**Descripción:** Sistema de manejo de estado del servidor con React Query v5, incluyendo cache automático, sincronización y mutations.

**Contenido:**

- ✅ Introducción a React Query
- ✅ Arquitectura implementada
- ✅ 25 hooks documentados (15 queries + 10 mutations)
- ✅ Queries: clients, tickets, materials, cash movements
- ✅ Mutations con invalidación automática
- ✅ Best practices y anti-patterns
- ✅ Ejemplos prácticos
- ✅ Guía de migración

**Cuándo consultar:**

- Al crear nuevos componentes que consumen datos
- Al implementar formularios con mutations
- Al optimizar performance de consultas
- Al hacer debugging de cache

---

### 3. [Guía de Configuración](./guides/CONFIGURATION_GUIDE.md)

**Descripción:** Sistema centralizado de configuración con validación de variables de entorno usando Zod.

**Contenido:**

- ✅ Validación type-safe de variables
- ✅ Feature flags
- ✅ Helpers de entorno
- ✅ Mensajes de error claros
- ✅ Configuración por categorías
- ✅ Guía de troubleshooting
- ✅ 450+ líneas de documentación

**Cuándo consultar:**

- Al configurar el proyecto por primera vez
- Al agregar nuevas variables de entorno
- Al implementar feature flags
- Al hacer debugging de configuración

---

### 4. [Guía de Validación con Zod](./guides/VALIDATION_GUIDE.md)

**Descripción:** Sistema completo de validación de datos usando Zod, con schemas para todos los recursos, mensajes en español e integración con React Query.

**Contenido:**

- ✅ Introducción a Zod
- ✅ Arquitectura del sistema
- ✅ 14 schemas documentados
- ✅ Validación en capas (UI + Backend)
- ✅ Hooks: useFormValidation, useZodForm
- ✅ Integración con React Query
- ✅ Validación en tiempo real
- ✅ Best practices y testing
- ✅ 700+ líneas de documentación

**Cuándo consultar:**

- Al crear formularios
- Al validar datos de usuarios
- Al integrar validación en mutations
- Al mostrar errores en UI
- Al hacer debugging de validaciones

---

### 5. [Guía de Servicios de Lógica de Negocio](./guides/BUSINESS_LOGIC_SERVICES.md)

**Descripción:** Arquitectura de servicios para separar la lógica de negocio de los componentes de React, con funciones puras, reutilizables y testeables.

**Contenido:**

- ✅ 4 servicios implementados (40+ funciones)
- ✅ PricingService - Cálculos financieros y formateo
- ✅ TicketService - Lógica de boletas y filtros
- ✅ CashService - Movimientos de caja y estadísticas
- ✅ DashboardService - Agregaciones y métricas ⭐ **NUEVO**
- ✅ Funciones puras sin dependencias
- ✅ Type-safe con TypeScript
- ✅ Documentación JSDoc completa
- ✅ Ejemplos de uso en componentes
- ✅ Best practices y anti-patterns
- ✅ 1,200+ líneas de código reutilizable

**Cuándo consultar:**

- Al implementar cálculos o transformaciones
- Al crear nueva lógica de negocio
- Al refactorizar componentes con lógica compleja
- Al escribir tests unitarios
- Al necesitar funciones reutilizables
- Al calcular estadísticas para reportes o dashboards

---

### 6. [Guía de Creación de Usuarios](./guides/USER_CREATION_GUIDE.md) ⭐

**Descripción:** Sistema de creación de usuarios que integra Supabase Auth con la tabla users, incluyendo invitaciones por email.

**Contenido:**

- ✅ API Route para creación segura de usuarios
- ✅ Integración con Supabase Auth Admin API
- ✅ Envío automático de emails de invitación
- ✅ Configuración de Service Role Key
- ✅ Flujo completo de invitación
- ✅ Personalización de emails
- ✅ Solución de problemas
- ✅ Ejemplos y testing

**Cuándo consultar:**

- Al configurar el sistema de usuarios por primera vez
- Al crear nuevos usuarios desde la app
- Cuando no llegan emails de invitación
- Al personalizar templates de email
- Al hacer debugging de creación de usuarios

---

### 7. [Guía del Sistema de Permisos](./guides/PERMISSIONS_GUIDE.md) 🔐 **NUEVO**

**Descripción:** Control de acceso basado en roles (RBAC) con restricciones por usuario en frontend y backend.

**Contenido:**

- ✅ 3 roles: Administrador, Operador, Consultor
- ✅ 30+ permisos granulares definidos
- ✅ Hook `usePermissions` para componentes
- ✅ Políticas RLS en Supabase
- ✅ Tabla comparativa de permisos por rol
- ✅ Ejemplos prácticos de uso
- ✅ Mejores prácticas de seguridad
- ✅ Guía de troubleshooting completa

**Cuándo consultar:**

- Al implementar restricciones por rol
- Al ocultar/deshabilitar funcionalidades según usuario
- Al crear nuevos permisos
- Al aplicar políticas RLS en Supabase
- Al hacer testing de roles y permisos

---

### 8. [Guía de Tipos de Clientes](./guides/CLIENT_TYPES_GUIDE.md) 📋 **NUEVO**

**Descripción:** Guía completa sobre los tipos de clientes del sistema, terminología oficial y mejores prácticas de implementación.

**Contenido:**

- ✅ Definición de 3 tipos de clientes
- ✅ Particular (sin cuenta corriente)
- ✅ No Particular (con cuenta corriente)
- ✅ Especial (con comisión)
- ✅ Mapeo DB ↔ UI
- ✅ Flujos de uso detallados
- ✅ Componentes afectados
- ✅ Reglas de negocio
- ✅ Advertencias y buenas prácticas
- ✅ Checklist para desarrolladores

**Cuándo consultar:**

- Al trabajar con módulo de clientes
- Al crear/editar clientes desde boletas
- Al mostrar tipos de clientes en la UI
- Al implementar filtros de clientes
- Al necesitar claridad sobre terminología
- Al hacer onboarding de nuevos desarrolladores

---

### 9. [Sistema de Cuenta Corriente](./guides/CLIENT_ACCOUNT_GUIDE.md) 💳 **NUEVO**

**Descripción:** Guía técnica completa del sistema de cuenta corriente de clientes, incluyendo automatización de movimientos desde boletas.

**Contenido:**

- ✅ Tabla `client_account_movements` completa
- ✅ Triggers automáticos para boletas
- ✅ Función SQL `register_client_payment()`
- ✅ RLS Policies y seguridad
- ✅ Validaciones Zod
- ✅ Hooks de React Query
- ✅ Componentes UI modulares
- ✅ Permisos RBAC
- ✅ Ejemplos prácticos de uso
- ✅ Checklist de implementación

**Cuándo consultar:**

- Al trabajar con cuentas corrientes de clientes
- Al registrar ventas a crédito
- Al implementar pagos manuales
- Al mostrar balances de clientes
- Para entender la integración con boletas
- Para debugging de movimientos

---

### 10. [Lógica de Cuenta Corriente](./guides/CLIENT_ACCOUNT_LOGIC.md) 📖 **NUEVO**

**Descripción:** Explicación detallada de la lógica de débitos, créditos y flujos de boletas en el sistema de cuenta corriente.

**Contenido:**

- ✅ Conceptos clave (débito/crédito)
- ✅ 4 flujos de boletas detallados
- ✅ Venta a crédito (pendiente → pagada)
- ✅ Venta de contado (pagada directo)
- ✅ Pagos manuales
- ✅ Reversión de pagos
- ✅ Ejemplos prácticos con tablas
- ✅ Casos especiales y troubleshooting
- ✅ Validaciones del sistema
- ✅ Diagramas de flujo ASCII

**Cuándo consultar:**

- Al necesitar entender qué es un débito/crédito
- Al configurar triggers de boletas
- Al hacer debugging de balances
- Para capacitar a nuevos usuarios
- Para entender casos edge (cancelaciones, reversiones)
- Para onboarding técnico

---

### 11. [Cuenta Corriente vs. Caja](./guides/CUENTA_CORRIENTE_VS_CAJA.md) 🔄 **NUEVO**

**Descripción:** Explicación detallada de las diferencias entre Cuenta Corriente y Caja, y cómo se relacionan con las boletas.

**Contenido:**

- ✅ Conceptos clave (deuda vs. efectivo)
- ✅ Diferencias fundamentales
- ✅ 4 flujos completos con diagramas
- ✅ Tabla resumen de triggers
- ✅ Implementación técnica
- ✅ Casos de uso reales
- ✅ Casos problemáticos y soluciones
- ✅ Checklist de validación
- ✅ Relación con boletas

**Cuándo consultar:**

- Al entender la diferencia entre ambos sistemas
- Al implementar nuevos triggers
- Al hacer debugging de balances
- Para capacitación de usuarios
- Para entender el flujo de efectivo vs. deuda
- Para onboarding de desarrolladores

---

### 12. [Mejoras del Tema Oscuro](./guides/DARK_THEME_IMPROVEMENTS.md) 🌙 **NUEVO**

**Descripción:** Documentación completa de la evolución del tema oscuro v1.0 a v2.0, con escalas de grises ricas y mejor ergonomía visual.

**Contenido:**

- ✅ Paleta de colores completa (v1.0 vs v2.0)
- ✅ 13 niveles de grises para jerarquía visual
- ✅ Cambio de negro puro a grises azulados
- ✅ Profundidad mediante capas (elevation)
- ✅ Ratios de contraste WCAG 2.1
- ✅ Guía de uso para desarrolladores
- ✅ Principios de diseño aplicados
- ✅ Comparación técnica detallada
- ✅ Impacto en UX y accesibilidad

**Cuándo consultar:**

- Al diseñar nuevos componentes
- Al elegir colores para estados (hover, active, disabled)
- Al necesitar entender la jerarquía visual
- Para mantener consistencia en modo oscuro
- Al validar accesibilidad y contraste
- Para onboarding de diseñadores

---

## 💡 Ejemplos de Código

### 1. [Ejemplos de Manejo de Errores](./examples/EXAMPLE_USAGE.tsx)

**Descripción:** 6 ejemplos prácticos de implementación del sistema de manejo de errores.

**Ejemplos incluidos:**

1. Manejo básico de errores
2. Validación con Zod
3. Wrapper de error handling
4. Loading states y recovery
5. Errores en efectos
6. Logging estratégico

**Uso:**

```typescript
import { useErrorHandler } from "@/hooks/use-error-handler";

// Ver ejemplos completos en el archivo
```

---

### 2. [Ejemplos de Validación](./examples/VALIDATION_EXAMPLES.tsx)

**Descripción:** 8 ejemplos prácticos de uso del sistema de validación con Zod.

**Ejemplos incluidos:**

1. Formulario simple con validación manual
2. Validación en tiempo real (onChange)
3. Usando useZodForm (wrapper simplificado)
4. Validación con datos complejos (boletas con items)
5. Validación silent (sin mostrar errores)
6. Validación incremental de campos
7. Integración directa con React Query mutations
8. Validación con errores de servidor

**Uso:**

```typescript
import { useFormValidation } from "@/hooks/use-form-validation";
import { createClientSchema } from "@/lib/validations";

// Ver ejemplos completos en el archivo
```

---

## 📝 Changelogs

### 1. [Changelog: Manejo de Errores](./changelogs/CHANGELOG_ERROR_HANDLING.md)

**Fecha:** 30 de Septiembre, 2025

**Resumen:**

- 7 archivos creados
- 8 archivos modificados
- ~1,200 líneas agregadas
- 16+ console.logs removidos
- 4 hooks actualizados (100% cobertura)

**Incluye:**

- Lista completa de archivos
- Estadísticas de implementación
- Mejoras implementadas
- Roadmap de próximos pasos

---

### 2. [Changelog: React Query](./changelogs/CHANGELOG_REACT_QUERY.md)

**Fecha:** 30 de Septiembre, 2025

**Resumen:**

- 9 archivos creados
- ~2,500 líneas agregadas
- 25 hooks implementados
- 4 recursos cubiertos
- Performance mejorada 70%+

**Incluye:**

- Configuración del QueryClient
- Cobertura de recursos
- Patrones de uso
- Métricas de performance
- Guía de migración

---

### 3. [Changelog: Sistema de Configuración](./changelogs/CHANGELOG_CONFIGURATION.md)

**Fecha:** 30 de Septiembre, 2025

**Resumen:**

- 4 archivos creados
- 5 archivos refactorizados
- ~880 líneas agregadas
- 67% reducción en uso directo de process.env
- 8 variables validadas

**Incluye:**

- Sistema centralizado con Zod
- .env.example documentado
- Feature flags implementados
- Documentación completa
- Guía de troubleshooting

---

### 4. [Changelog: Sistema de Validación](./changelogs/CHANGELOG_VALIDATION.md)

**Fecha:** 30 de Septiembre, 2025

**Resumen:**

- 9 archivos creados
- ~2,837 líneas agregadas
- 14 schemas implementados
- 47+ campos validados
- 4 recursos cubiertos al 100%

**Incluye:**

- Schemas de validación completos
- Hooks de validación
- Integración con React Query
- Documentación exhaustiva
- 8 ejemplos prácticos

---

## 🚀 Quick Start

### Para Desarrolladores Nuevos

1. **Lee primero:**

   - [README.md principal](../README.md) del proyecto
   - Este archivo (índice de documentación)

2. **Familiarízate con:**

   - [Guía de Manejo de Errores](./guides/ERROR_HANDLING_GUIDE.md)
   - [Guía de React Query](./guides/REACT_QUERY_GUIDE.md)

3. **Explora ejemplos:**

   - [Ejemplos de uso](./examples/EXAMPLE_USAGE.tsx)

4. **Revisa cambios recientes:**
   - [Changelogs](./changelogs/)

### Para Nuevas Implementaciones

**Crear un nuevo componente con datos:**

```typescript
// 1. Importar el hook de query
import { useClientsQuery } from "@/hooks/queries/use-clients-query";
import { useErrorHandler } from "@/hooks/use-error-handler";

// 2. Usar en el componente
function MyComponent() {
  const { data, isLoading, error } = useClientsQuery();
  const { handleError } = useErrorHandler();

  if (isLoading) return <Loading />;
  if (error) {
    handleError(error);
    return <Error />;
  }

  return <div>{/* Renderizar data */}</div>;
}
```

**Crear un formulario con mutation:**

```typescript
import { useCreateClientMutation } from "@/hooks/queries/use-clients-query";

function CreateForm() {
  const createClient = useCreateClientMutation();

  const handleSubmit = async (data) => {
    await createClient.mutateAsync(data);
    // ✅ Toast de éxito automático
    // ✅ Cache se actualiza solo
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={createClient.isPending}>
        {createClient.isPending ? "Guardando..." : "Crear"}
      </button>
    </form>
  );
}
```

---

## 🛠️ Herramientas de Desarrollo

### React Query DevTools

**Ubicación:** Esquina inferior derecha (solo en desarrollo)

**Funcionalidades:**

- 🔍 Ver queries activas
- 💾 Inspeccionar cache
- 🔄 Trigger refetch manual
- 🗑️ Clear cache
- ⚙️ Ver configuración

**Acceso:** Automático al correr `npm run dev`

### Logger Service

**Niveles disponibles:**

```typescript
import { logger } from "@/lib/logger";

logger.debug("Solo en desarrollo");
logger.info("Información general");
logger.warn("Advertencia");
logger.error("Error crítico");
logger.event("analytics_event", { data });
```

**Solo en desarrollo:** Los logs de debug no se muestran en producción.

---

## 📖 Recursos Adicionales

### Documentación Externa

- [Next.js 14 Docs](https://nextjs.org/docs)
- [React Query v5](https://tanstack.com/query/latest)
- [Supabase Docs](https://supabase.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Comunidad

- [Next.js Discord](https://nextjs.org/discord)
- [React Query Discord](https://discord.com/invite/tanstack)
- [Supabase Discord](https://discord.supabase.com/)

---

## 🔄 Actualizaciones

Esta documentación se actualiza con cada mejora significativa del sistema.

**Última actualización:** 30 de Septiembre, 2025

**Versiones:**

- Sistema de Errores: v1.0.0
- React Query: v5 (implementación completa)
- Sistema de Validación: v1.0.0
- Sistema de Configuración: v1.0.0

---

## 💬 Soporte

Para dudas o sugerencias sobre la documentación:

1. Revisa las guías correspondientes
2. Consulta los ejemplos de código
3. Revisa los changelogs
4. Contacta al equipo de desarrollo

---

## 📋 Checklist de Implementación

Al implementar nuevas features, asegúrate de:

- [ ] Usar hooks de React Query para datos del servidor
- [ ] Implementar manejo de errores con `useErrorHandler`
- [ ] Agregar logging apropiado con `logger`
- [ ] Validar datos con Zod (si aplica)
- [ ] Actualizar documentación si es necesario
- [ ] Agregar tests (cuando se implemente testing)
- [ ] Verificar con React Query DevTools

---

## 🎓 Convenciones del Proyecto

### Nomenclatura

**Hooks de Query:**

```typescript
// Pattern: use<Resource>Query
useClientsQuery();
useClientQuery(id);
```

**Hooks de Mutation:**

```typescript
// Pattern: use<Action><Resource>Mutation
useCreateClientMutation();
useUpdateClientMutation();
useDeleteClientMutation();
```

**Query Keys:**

```typescript
// Centralizados en lib/query-client.ts
queryKeys.clients; // Lista
queryKeys.client(id); // Item específico
```

### Manejo de Errores

**En hooks:**

```typescript
try {
  // operación
} catch (err) {
  logSupabaseError("operation", err, { context });
  const appError = handleSupabaseError(err, "operation");
  return { data: null, error: appError.message };
}
```

**En componentes:**

```typescript
const { handleError, showSuccess } = useErrorHandler();

try {
  await operation();
  showSuccess("Éxito");
} catch (error) {
  handleError(error, "Contexto del error");
}
```

---

**Documentación mantenida por el equipo de desarrollo de Prensadora Marquez.**

_Última revisión: 30 de Septiembre, 2025_
