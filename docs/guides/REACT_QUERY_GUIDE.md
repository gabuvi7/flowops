# 🔄 Guía de React Query (TanStack Query)

Esta guía documenta el sistema de manejo de estado del servidor implementado con React Query.

## 📚 Tabla de Contenidos

1. [¿Qué es React Query?](#qué-es-react-query)
2. [Arquitectura](#arquitectura)
3. [Query Hooks](#query-hooks)
4. [Mutation Hooks](#mutation-hooks)
5. [Best Practices](#best-practices)
6. [Ejemplos de Uso](#ejemplos-de-uso)

---

## ¿Qué es React Query?

React Query es una biblioteca para manejo de estado del servidor que:

- ✅ **Cache automático** - Los datos se cachean y reutilizan
- ✅ **Sincronización** - Mantiene datos sincronizados entre componentes
- ✅ **Refetch inteligente** - Actualiza datos cuando es necesario
- ✅ **Optimistic Updates** - Actualiza UI antes de confirmar con servidor
- ✅ **Invalidación** - Marca datos como stale cuando cambian
- ✅ **Retry automático** - Reintenta operaciones fallidas
- ✅ **Loading/Error states** - Manejo automático de estados

---

## Arquitectura

```
┌─────────────────────────────────────────────┐
│           QueryProvider (app/layout.tsx)     │
│  Envuelve toda la aplicación                │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│          QueryClient (lib/query-client.ts)   │
│  - Configuración global                     │
│  - Query keys centralizados                 │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│      Query Hooks (hooks/queries/)            │
│  - useClientsQuery                          │
│  - useTicketsQuery                          │
│  - useMaterialsQuery                        │
│  - useCashMovementsQuery                    │
└─────────────────────────────────────────────┘
```

---

## Query Hooks

### Clients

#### `useClientsQuery()`

Obtiene todos los clientes activos.

```typescript
import { useClientsQuery } from "@/hooks/queries/use-clients-query";

function ClientList() {
  const { data: clients, isLoading, error } = useClientsQuery();

  if (isLoading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {clients.map((client) => (
        <div key={client.id}>{client.name}</div>
      ))}
    </div>
  );
}
```

**Características:**

- Cache: 5 minutos
- Refetch: Al hacer focus en ventana
- Retry: 2 intentos

#### `useClientQuery(id)`

Obtiene un cliente específico por ID.

```typescript
const { data: client } = useClientQuery(clientId);
```

#### `useClientSearchQuery(query)`

Busca clientes por nombre, documento o email.

```typescript
const { data: results } = useClientSearchQuery(searchTerm);
```

**Nota:** Solo se ejecuta si el query tiene al menos 2 caracteres.

---

### Tickets

#### `useTicketsQuery()`

Obtiene todas las boletas con relaciones (client, items, materials).

```typescript
import { useTicketsQuery } from "@/hooks/queries/use-tickets-query";

function TicketList() {
  const { data: tickets, isLoading, error, refetch } = useTicketsQuery();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <button onClick={() => refetch()}>Actualizar</button>
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} />
      ))}
    </div>
  );
}
```

#### `useTicketQuery(id)`

Obtiene una boleta específica.

```typescript
const { data: ticket } = useTicketQuery(ticketId);
```

#### `useTicketsByClientQuery(clientId)`

Obtiene todas las boletas de un cliente.

```typescript
const { data: clientTickets } = useTicketsByClientQuery(clientId);
```

#### `useTicketStatsQuery(startDate?, endDate?)`

Obtiene estadísticas de boletas con filtros opcionales de fecha.

```typescript
const { data: stats } = useTicketStatsQuery("2025-01-01", "2025-01-31");

// stats contiene:
// - totalTickets
// - totalIngresos
// - totalEgresos
// - totalAmountARS
// - totalAmountUSD
// - pendingTickets
```

---

### Materials

#### `useMaterialsQuery()`

Obtiene todos los materiales activos.

```typescript
const { data: materials } = useMaterialsQuery();
```

#### `useMaterialQuery(id)`

Obtiene un material específico.

```typescript
const { data: material } = useMaterialQuery(materialId);
```

#### `useLowStockMaterialsQuery()`

Obtiene materiales con stock bajo (current_stock <= min_stock).

```typescript
const { data: lowStockMaterials } = useLowStockMaterialsQuery();

// Útil para alertas en dashboard
```

**Nota:** Se refresca cada 2 minutos para alertas en tiempo real.

---

### Cash Movements

#### `useCashMovementsQuery()`

Obtiene todos los movimientos de caja.

```typescript
const { data: movements } = useCashMovementsQuery();
```

#### `useCashBalanceQuery(currency)`

Obtiene el balance actual de una moneda.

```typescript
const { data: balanceARS } = useCashBalanceQuery("ARS");
const { data: balanceUSD } = useCashBalanceQuery("USD");
```

#### `useCashMovementsByPeriodQuery(startDate, endDate)`

Obtiene movimientos en un período específico.

```typescript
const { data: movements } = useCashMovementsByPeriodQuery(
  "2025-01-01",
  "2025-01-31"
);
```

#### `useCashStatsQuery(startDate?, endDate?)`

Obtiene estadísticas de caja.

```typescript
const { data: stats } = useCashStatsQuery();

// stats contiene:
// - totalIngresos/Egresos
// - totalIngresosARS/USD
// - totalEgresosARS/USD
// - balanceARS/USD
```

---

## Mutation Hooks

### Clients

#### `useCreateClientMutation()`

Crea un nuevo cliente.

```typescript
import { useCreateClientMutation } from "@/hooks/queries/use-clients-query";

function CreateClientForm() {
  const createClient = useCreateClientMutation();

  const handleSubmit = async (data) => {
    await createClient.mutateAsync({
      name: data.name,
      client_type: "particular",
      // ...
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button type="submit" disabled={createClient.isPending}>
        {createClient.isPending ? "Guardando..." : "Crear Cliente"}
      </button>
    </form>
  );
}
```

**Características:**

- ✅ Invalidación automática de `queryKeys.clients`
- ✅ Toast de éxito automático
- ✅ Manejo de errores integrado

#### `useUpdateClientMutation()`

Actualiza un cliente existente.

```typescript
const updateClient = useUpdateClientMutation();

await updateClient.mutateAsync({
  id: clientId,
  updates: { name: "Nuevo Nombre" },
});
```

#### `useDeleteClientMutation()`

Elimina un cliente (soft delete).

```typescript
const deleteClient = useDeleteClientMutation();

await deleteClient.mutateAsync(clientId);
```

---

### Tickets

#### `useCreateTicketMutation()`

Crea una nueva boleta con items.

```typescript
const createTicket = useCreateTicketMutation();

await createTicket.mutateAsync({
  ticketData: {
    ticket_type: "ingreso",
    client_id: clientId,
    currency: "ARS",
    total_amount: 1000,
    // ...
  },
  items: [
    {
      material_id: materialId,
      quantity: 10,
      unit_price: 100,
      line_total: 1000,
    },
    // ...
  ],
});
```

**Características:**

- ✅ Genera número de boleta automáticamente
- ✅ Crea boleta y sus items en transacción
- ✅ Log de evento de negocio
- ✅ Invalidación múltiple de queries

#### `useUpdateTicketStatusMutation()`

Actualiza el estado de una boleta.

```typescript
const updateStatus = useUpdateTicketStatusMutation();

await updateStatus.mutateAsync({
  id: ticketId,
  status: "pagada",
  paymentDate: new Date().toISOString(),
});
```

---

### Materials

#### `useCreateMaterialMutation()`

Crea un nuevo material.

```typescript
const createMaterial = useCreateMaterialMutation();

await createMaterial.mutateAsync({
  name: "Cobre 2°",
  category: "Metales",
  unit: "kg",
  current_stock: 0,
  min_stock: 10,
  // ...
});
```

#### `useUpdateMaterialMutation()`

Actualiza un material.

```typescript
const updateMaterial = useUpdateMaterialMutation();

await updateMaterial.mutateAsync({
  id: materialId,
  updates: { current_sale_price_ars: 1200 },
});
```

#### `useUpdateStockMutation()`

Actualiza el stock de un material.

```typescript
const updateStock = useUpdateStockMutation();

await updateStock.mutateAsync({
  id: materialId,
  newStock: 50,
});
```

---

### Cash Movements

#### `useCreateCashMovementMutation()`

Registra un nuevo movimiento de caja.

```typescript
const createMovement = useCreateCashMovementMutation();

await createMovement.mutateAsync({
  movement_type: "ingreso",
  category: "Venta de material",
  currency: "ARS",
  amount: 5000,
  description: "Venta de cobre",
  ticket_id: ticketId, // opcional
});
```

---

## Best Practices

### ✅ DO

1. **Usa los hooks de queries en lugar de los antiguos**

```typescript
// ❌ Antiguo (No usar más)
const { clients, loading, error } = useClients();

// ✅ Nuevo (React Query)
const { data: clients, isLoading, error } = useClientsQuery();
```

2. **Aprovecha el cache**

```typescript
// Los datos se reutilizan automáticamente
function Component1() {
  const { data } = useClientsQuery(); // Fetch inicial
}

function Component2() {
  const { data } = useClientsQuery(); // Usa cache, no fetch
}
```

3. **Usa enabled para queries condicionales**

```typescript
const { data: client } = useClientQuery(clientId, {
  enabled: !!clientId, // Solo fetch si hay clientId
});
```

4. **Maneja estados de carga correctamente**

```typescript
const { data, isLoading, isFetching, error } = useClientsQuery();

if (isLoading) return <LoadingSpinner />; // Primera carga
if (error) return <ErrorMessage error={error} />;

return (
  <div>
    {isFetching && <Badge>Actualizando...</Badge>}
    <ClientList clients={data} />
  </div>
);
```

5. **Usa mutateAsync para operaciones secuenciales**

```typescript
const createClient = useCreateClientMutation();
const createTicket = useCreateTicketMutation();

const handleSubmit = async () => {
  try {
    const client = await createClient.mutateAsync(clientData);
    await createTicket.mutateAsync({
      ticketData: { client_id: client.id, ... }
    });
  } catch (error) {
    // Error ya manejado por los hooks
  }
};
```

### ❌ DON'T

1. **No uses los hooks antiguos de useState**

```typescript
// ❌ No hacer esto
const [clients, setClients] = useState([]);
useEffect(() => {
  fetchClients().then(setClients);
}, []);

// ✅ Hacer esto
const { data: clients } = useClientsQuery();
```

2. **No invalides queries manualmente sin necesidad**

```typescript
// ❌ Innecesario - los mutations ya invalidan
const createClient = useCreateClientMutation();
const queryClient = useQueryClient();

await createClient.mutateAsync(data);
queryClient.invalidateQueries({ queryKey: queryKeys.clients }); // Ya se hace automático

// ✅ Solo invalida si hay lógica custom
```

3. **No hagas fetch manual si React Query puede hacerlo**

```typescript
// ❌ No hacer esto
const [data, setData] = useState();
useEffect(() => {
  fetch("/api/clients")
    .then((r) => r.json())
    .then(setData);
}, []);

// ✅ Usar React Query
const { data } = useClientsQuery();
```

4. **No ignores los estados de error**

```typescript
// ❌ Incompleto
const { data } = useClientsQuery();
return <div>{data?.map(...)}</div>;

// ✅ Maneja todos los estados
const { data, isLoading, error } = useClientsQuery();
if (isLoading) return <Loading />;
if (error) return <Error message={error.message} />;
return <div>{data.map(...)}</div>;
```

---

## Ejemplos de Uso

### Ejemplo 1: Lista con Crear/Editar/Eliminar

```typescript
import {
  useClientsQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
} from "@/hooks/queries/use-clients-query";

function ClientManagement() {
  const { data: clients, isLoading } = useClientsQuery();
  const createClient = useCreateClientMutation();
  const updateClient = useUpdateClientMutation();
  const deleteClient = useDeleteClientMutation();

  const handleCreate = async (data) => {
    await createClient.mutateAsync(data);
    // Toast de éxito automático
    // Lista se actualiza automáticamente
  };

  const handleUpdate = async (id, updates) => {
    await updateClient.mutateAsync({ id, updates });
  };

  const handleDelete = async (id) => {
    if (confirm("¿Eliminar cliente?")) {
      await deleteClient.mutateAsync(id);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <button onClick={() => handleCreate({ name: "Nuevo" })}>
        Crear Cliente
      </button>
      {clients.map((client) => (
        <div key={client.id}>
          <span>{client.name}</span>
          <button onClick={() => handleUpdate(client.id, { name: "Editado" })}>
            Editar
          </button>
          <button onClick={() => handleDelete(client.id)}>Eliminar</button>
        </div>
      ))}
    </div>
  );
}
```

### Ejemplo 2: Dashboard con Múltiples Queries

```typescript
function Dashboard() {
  const { data: clients } = useClientsQuery();
  const { data: tickets } = useTicketsQuery();
  const { data: lowStockMaterials } = useLowStockMaterialsQuery();
  const { data: balanceARS } = useCashBalanceQuery("ARS");
  const { data: balanceUSD } = useCashBalanceQuery("USD");

  // Todos los datos se cargan en paralelo
  // Cache se comparte entre componentes
  // Refetch automático al hacer focus

  return (
    <div>
      <StatsCard label="Clientes" value={clients?.length} />
      <StatsCard label="Boletas" value={tickets?.length} />
      <StatsCard label="Alertas Stock" value={lowStockMaterials?.length} />
      <StatsCard label="Caja ARS" value={`$${balanceARS}`} />
      <StatsCard label="Caja USD" value={`US$${balanceUSD}`} />
    </div>
  );
}
```

### Ejemplo 3: Formulario con Loading States

```typescript
function CreateTicketForm() {
  const { data: clients } = useClientsQuery();
  const { data: materials } = useMaterialsQuery();
  const createTicket = useCreateTicketMutation();

  const handleSubmit = async (data) => {
    await createTicket.mutateAsync({
      ticketData: data,
      items: data.items,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <select disabled={!clients}>
        {clients?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <select disabled={!materials}>
        {materials?.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>

      <button type="submit" disabled={createTicket.isPending}>
        {createTicket.isPending ? "Creando..." : "Crear Boleta"}
      </button>
    </form>
  );
}
```

### Ejemplo 4: Búsqueda con Debounce

```typescript
import { useState, useEffect } from "react";
import { useClientSearchQuery } from "@/hooks/queries/use-clients-query";

function ClientSearch() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: results, isLoading } = useClientSearchQuery(debouncedTerm);

  return (
    <div>
      <input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Buscar cliente..."
      />
      {isLoading && <span>Buscando...</span>}
      {results?.map((client) => (
        <div key={client.id}>{client.name}</div>
      ))}
    </div>
  );
}
```

---

## DevTools

React Query incluye devtools para debugging:

```typescript
// Ya configurado en components/query-provider.tsx
<ReactQueryDevtools initialIsOpen={false} position="bottom" />
```

**Características de DevTools:**

- Ver todas las queries activas
- Inspeccionar data, status, fetchStatus
- Ver query keys y configuración
- Trigger refetch manual
- Clear cache

**Solo disponible en desarrollo.**

---

## Migración desde Hooks Antiguos

### Antes (use-clients.ts)

```typescript
export function useClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClients().then(setClients);
  }, []);

  return { clients, loading, error };
}
```

### Después (use-clients-query.ts)

```typescript
export function useClientsQuery() {
  return useQuery({
    queryKey: queryKeys.clients,
    queryFn: fetchClients,
  });
}

// Uso:
const { data: clients, isLoading, error } = useClientsQuery();
```

**Ventajas:**

- ✅ Cache automático
- ✅ Refetch inteligente
- ✅ Retry automático
- ✅ Sincronización entre componentes
- ✅ Menos código boilerplate

---

## Soporte

Para dudas sobre React Query:

1. Consulta esta guía
2. Revisa los ejemplos en `hooks/queries/`
3. Visita la [documentación oficial](https://tanstack.com/query/latest)

---

_Guía actualizada: 30 de Septiembre, 2025_
_Versión: React Query v5_
