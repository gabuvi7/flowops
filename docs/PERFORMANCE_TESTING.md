# 🧪 Testing y Medición de Performance

## 📋 Guía de Testing para SSR/RSC

### **1. Testing Manual**

#### **✅ Checklist de Funcionalidad**

- [ ] **Dashboard**

  - [ ] Carga inicial sin pantalla de loading
  - [ ] Stats cards muestran datos correctos
  - [ ] Transacciones recientes se cargan
  - [ ] Alertas de stock bajo funcionan
  - [ ] Permisos de consultor respetados

- [ ] **Tickets**

  - [ ] Lista de boletas pre-renderizada
  - [ ] Filtros funcionan correctamente
  - [ ] Crear boleta mantiene datos en cache
  - [ ] Actualizar estado invalida cache
  - [ ] Materials y Clients pre-cargados en formulario

- [ ] **Materials**

  - [ ] Lista de materiales cargada instantáneamente
  - [ ] Crear/editar material funciona
  - [ ] Ajustar stock actualiza correctamente
  - [ ] Paginación funciona sin re-fetch

- [ ] **Clients**

  - [ ] Lista de clientes pre-renderizada
  - [ ] Filtros sin loading
  - [ ] CRUD completo funciona
  - [ ] Confirmaciones de eliminación

- [ ] **Cash**

  - [ ] Últimos 1000 movimientos cargados
  - [ ] Paginación frontend sin delays
  - [ ] Balance acumulado calcula bien
  - [ ] Crear movimiento invalida cache

- [ ] **Users**

  - [ ] Lista de usuarios pre-cargada
  - [ ] Invitaciones funcionan
  - [ ] Permisos aplicados correctamente

- [ ] **Reports**
  - [ ] Datos de reportes pre-calculados
  - [ ] Exportación CSV/Excel funciona
  - [ ] Gráficos renderizan rápido
  - [ ] Filtros de fecha funcionan

### **2. Testing de Performance**

#### **A. Chrome DevTools**

```bash
# 1. Abrir DevTools (F12)
# 2. Network tab
# 3. Throttling: Fast 3G
# 4. Disable cache
# 5. Hard reload
```

**Métricas a medir:**

- **Requests totales**: Debería ser ≤ 5 (vs 10+ antes)
- **Datos transferidos**: ≤ 200KB iniciales
- **Tiempo de carga**: ≤ 1.5s

#### **B. Lighthouse**

```bash
# En Chrome DevTools
# 1. Lighthouse tab
# 2. Mode: Navigation
# 3. Device: Mobile
# 4. Generate report
```

**Scores esperados:**

- **Performance**: ≥ 90
- **Accessibility**: ≥ 95
- **Best Practices**: ≥ 95
- **SEO**: ≥ 90

#### **C. Core Web Vitals**

| Métrica                            | Target  | Bueno   | Necesita Mejora |
| ---------------------------------- | ------- | ------- | --------------- |
| **LCP** (Largest Contentful Paint) | ≤ 2.5s  | ≤ 2.5s  | > 4.0s          |
| **FID** (First Input Delay)        | ≤ 100ms | ≤ 100ms | > 300ms         |
| **CLS** (Cumulative Layout Shift)  | ≤ 0.1   | ≤ 0.1   | > 0.25          |
| **FCP** (First Contentful Paint)   | ≤ 1.8s  | ≤ 1.8s  | > 3.0s          |
| **TTFB** (Time to First Byte)      | ≤ 600ms | ≤ 600ms | > 1800ms        |

### **3. Testing de Cache**

#### **Verificar Revalidation**

```bash
# Terminal 1: Monitorear logs del servidor
npm run dev

# Terminal 2: Hacer requests
curl http://localhost:3000/dashboard
```

**En los logs deberías ver:**

```
🔍 Ejecutando cachedQuery { tags: ['dashboard', 'dashboard-stats'], revalidate: 120 }
✅ cachedQuery ejecutada { tags: ['dashboard'] }
```

**Segunda request (dentro de 2 minutos):**

```
# No debería hacer queries a Supabase - usa cache
```

**Tercera request (después de 2 minutos):**

```
🔍 Ejecutando cachedQuery (revalidation)
✅ cachedQuery ejecutada { tags: ['dashboard'] }
```

#### **Verificar Invalidación Manual**

```typescript
// En un mutation hook
import { revalidateCache } from "@/lib/supabase-server";

// Después de crear/editar
await revalidateCache(["tickets", "tickets-list"]);
```

**Resultado esperado:**

- Cache se invalida inmediatamente
- Próxima navegación fetch datos frescos

### **4. Testing de Hidratación**

#### **Verificar que React Query usa datos del servidor**

```typescript
// En un componente cliente
import { useQuery } from "@tanstack/react-query";

export function Component() {
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["resource"],
    queryFn: fetchData,
  });

  // En primera carga:
  // ✅ isLoading = false (datos hidratados)
  // ✅ isFetching = false (no hace fetch)
  // ❌ isLoading = true (NO hidratado - ERROR)

  console.log("Loading:", isLoading, "Fetching:", isFetching);

  return ...;
}
```

**Resultado esperado:**

- Primera renderización: `Loading: false, Fetching: false`
- No debería haber flash de loading

### **5. Testing de Errores**

#### **Escenarios a probar:**

1. **Supabase offline**

   - ✅ App debería funcionar con cache
   - ✅ Mutaciones deberían mostrar error
   - ✅ No crash completo

2. **Query timeout**

   - ✅ `prefetchWithTimeout` debería funcionar
   - ✅ App carga sin datos (estado vacío)

3. **Datos inválidos**

   - ✅ Zod validation catch errors
   - ✅ Fallback a estado vacío

4. **Cache corrupto**
   - ✅ React Query refetch automático
   - ✅ Usuario ve mensaje de error

## 📊 Herramientas de Monitoreo

### **1. Next.js Analytics (Vercel)**

Si deploys en Vercel, tienes métricas automáticas:

```typescript
// app/layout.tsx
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```

### **2. React Query Devtools**

Ya implementado en desarrollo:

```typescript
// components/query-provider.tsx
{
  isDevelopment && featureFlags.enableQueryDevtools && (
    <ReactQueryDevtools initialIsOpen={false} position="bottom" />
  );
}
```

**Uso:**

1. Abrir en desarrollo
2. Ver queries en cache
3. Ver estado de hidratación
4. Debuggear invalidations

### **3. Custom Performance Monitoring**

```typescript
// lib/performance.ts
export function measurePerformance(metricName: string) {
  if (typeof window === "undefined") return;

  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      console.log(`${metricName}:`, entry.duration, "ms");

      // Opcional: enviar a analytics
      // analytics.track(metricName, { duration: entry.duration });
    }
  });

  observer.observe({ entryTypes: ["measure"] });
}

// Uso en componentes
performance.mark("component-start");
// ... render logic
performance.mark("component-end");
performance.measure("component-render", "component-start", "component-end");
```

## 🔧 Comandos Útiles

### **Build de Producción**

```bash
# Build optimizado
npm run build

# Analizar bundle size
npm run build && npm run analyze

# Verificar que no hay errores de SSR
npm run build 2>&1 | grep "Error"
```

### **Testing de Performance**

```bash
# Lighthouse CI
npm install -g @lhci/cli
lhci autorun --url=http://localhost:3000

# Bundle analyzer
npm install --save-dev @next/bundle-analyzer
```

### **Logs de Cache**

```bash
# Ver logs de cache en desarrollo
npm run dev | grep "cachedQuery"

# Ver tags de invalidación
npm run dev | grep "Revalidando cache"
```

## 📈 Métricas de Éxito

### **Performance**

| Métrica                | Objetivo | Estado Actual |
| ---------------------- | -------- | ------------- |
| Lighthouse Performance | ≥ 90     | 🟢 Verificar  |
| FCP                    | ≤ 1.0s   | 🟢 Verificar  |
| LCP                    | ≤ 1.5s   | 🟢 Verificar  |
| TTI                    | ≤ 2.0s   | 🟢 Verificar  |
| Bundle JS              | ≤ 200KB  | 🟢 Verificar  |

### **UX**

| Métrica                    | Objetivo | Estado Actual   |
| -------------------------- | -------- | --------------- |
| Tiempo sin loading inicial | 100%     | 🟢 Implementado |
| Cache hit rate             | ≥ 80%    | 🟡 Por medir    |
| Error rate                 | ≤ 1%     | 🟡 Por medir    |

### **Cache**

| Recurso   | Hit Rate Esperado | Invalidations por Hora |
| --------- | ----------------- | ---------------------- |
| Dashboard | 85%               | ~30 (revalidation)     |
| Tickets   | 75%               | ~60 (dinámico)         |
| Materials | 90%               | ~20 (estático)         |
| Clients   | 90%               | ~20 (estático)         |
| Cash      | 70%               | ~60 (muy dinámico)     |

## 🐛 Debugging

### **Cache no se invalida**

```typescript
// Verificar tags
console.log("Invalidating:", tags);
await revalidateCache(tags);

// Forzar invalidación de todo
import { revalidatePath } from "next/cache";
revalidatePath("/dashboard");
```

### **Datos no se hidratan**

```typescript
// Verificar en page.tsx
console.log("Prefetched data:", queryClient.getQueryData(queryKeys.resource));

// Verificar dehydration
const dehydrated = dehydrate(queryClient);
console.log("Dehydrated queries:", dehydrated.queries.length);
```

### **Performance peor que antes**

1. **Verificar cache**

   - ¿Se está usando el cache?
   - ¿Revalidation muy corto?

2. **Verificar bundle**

   - ¿Imports innecesarios?
   - ¿Componentes grandes sin code splitting?

3. **Verificar queries**
   - ¿Queries en cascada?
   - ¿Múltiples requests cuando podría ser uno?

## ✅ Checklist Final

Antes de dar por completa la implementación:

- [ ] Todos los módulos tienen SSR/RSC
- [ ] Cache funciona correctamente
- [ ] Invalidación funciona en mutaciones
- [ ] No hay flash de loading inicial
- [ ] Lighthouse score ≥ 90
- [ ] React Query Devtools funciona
- [ ] Logs de cache son claros
- [ ] Build de producción sin errores
- [ ] Testing manual completo
- [ ] Documentación actualizada

---

**Última actualización**: Octubre 2025  
**Estado**: ✅ Implementación completa
