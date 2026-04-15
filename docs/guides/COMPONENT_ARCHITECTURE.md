# Arquitectura de Componentes - Prensadora Marquez

## 📁 Nueva Estructura Propuesta

```
components/
├── layout/                    # Componentes de layout
│   ├── Sidebar/
│   │   ├── sidebar.tsx       ✅ Ya existe
│   │   ├── menu-item.tsx     ⭐ NUEVO
│   │   └── user-profile.tsx  ⭐ NUEVO
│   ├── Header/
│   │   ├── header.tsx        ⭐ NUEVO
│   │   └── header-actions.tsx ⭐ NUEVO
│   └── page-header.tsx       ⭐ NUEVO (título + breadcrumbs)
│
├── auth/                     # Componentes de autenticación
│   ├── login-form.tsx        ⭐ NUEVO (desde auth-forms)
│   ├── signup-form.tsx       ⭐ NUEVO (desde auth-forms)
│   ├── auth-provider.tsx     ✅ Mover aquí
│   └── first-user-setup.tsx  ✅ Mover aquí
│
├── dashboard/                # Módulo Dashboard
│   ├── dashboard.tsx         ⭐ Main component (simplificado)
│   ├── stats-cards.tsx       ⭐ NUEVO (tarjetas de estadísticas)
│   ├── recent-transactions.tsx ⭐ NUEVO
│   ├── low-stock-alerts.tsx  ⭐ NUEVO
│   └── daily-summary.tsx     ⭐ NUEVO
│
├── clients/                  # Módulo Clientes
│   ├── client-management.tsx ⭐ Main component (simplificado)
│   ├── client-list.tsx       ⭐ NUEVO (tabla)
│   ├── client-form.tsx       ⭐ NUEVO (crear/editar)
│   ├── client-card.tsx       ⭐ NUEVO (vista de tarjeta)
│   ├── client-filters.tsx    ⭐ NUEVO
│   └── client-stats.tsx      ⭐ NUEVO
│
├── materials/                # Módulo Materiales
│   ├── material-management.tsx ⭐ Main component (simplificado)
│   ├── material-list.tsx     ⭐ NUEVO (tabla)
│   ├── material-form.tsx     ⭐ NUEVO (crear/editar)
│   ├── material-card.tsx     ⭐ NUEVO (vista de tarjeta)
│   ├── material-filters.tsx  ⭐ NUEVO
│   └── material-stats.tsx    ⭐ NUEVO
│
├── tickets/                  # Módulo Boletas
│   ├── ticket-management.tsx ⭐ Main component (simplificado)
│   ├── ticket-list.tsx       ⭐ NUEVO (tabla)
│   ├── ticket-form.tsx       ⭐ NUEVO (crear/editar)
│   ├── ticket-items-form.tsx ⭐ NUEVO (materiales de la boleta)
│   ├── ticket-card.tsx       ⭐ NUEVO (vista de tarjeta)
│   ├── ticket-filters.tsx    ⭐ NUEVO
│   └── ticket-summary.tsx    ⭐ NUEVO (totales y descuentos)
│
├── cash/                     # Módulo Caja
│   ├── cash-control.tsx      ⭐ Main component (simplificado)
│   ├── cash-balance-cards.tsx ⭐ NUEVO (ARS/USD)
│   ├── cash-movement-list.tsx ⭐ NUEVO (tabla)
│   ├── cash-movement-form.tsx ⭐ NUEVO (crear movimiento)
│   ├── cash-filters.tsx      ⭐ NUEVO
│   └── cash-stats.tsx        ⭐ NUEVO
│
├── reports/                  # Módulo Reportes
│   ├── reports.tsx           ⭐ Main component (simplificado)
│   ├── summary-cards.tsx     ⭐ NUEVO
│   ├── daily-chart.tsx       ⭐ NUEVO
│   ├── category-chart.tsx    ⭐ NUEVO
│   ├── material-chart.tsx    ⭐ NUEVO
│   ├── client-chart.tsx      ⭐ NUEVO
│   └── report-filters.tsx    ⭐ NUEVO
│
├── users/                    # Módulo Usuarios
│   ├── user-management.tsx   ⭐ Main component (simplificado)
│   ├── user-list.tsx         ⭐ NUEVO (tabla)
│   ├── user-form.tsx         ⭐ NUEVO (crear/editar)
│   ├── user-card.tsx         ⭐ NUEVO (vista de tarjeta)
│   └── user-invite-dialog.tsx ⭐ NUEVO
│
├── shared/                   # Componentes compartidos
│   ├── data-table.tsx        ⭐ NUEVO (tabla genérica reutilizable)
│   ├── empty-state.tsx       ⭐ NUEVO (sin datos)
│   ├── loading-state.tsx     ⭐ NUEVO (cargando)
│   ├── error-state.tsx       ⭐ NUEVO (error)
│   ├── stat-card.tsx         ⭐ NUEVO (tarjeta de estadística)
│   ├── currency-badge.tsx    ⭐ NUEVO (badge de moneda)
│   ├── status-badge.tsx      ⭐ NUEVO (badge de estado)
│   ├── confirm-dialog.tsx    ⭐ NUEVO (confirmación de acciones)
│   └── search-input.tsx      ⭐ NUEVO (input de búsqueda)
│
├── settings/                 # Configuración
│   ├── feature-flags.tsx     ✅ Mover aquí
│   └── theme-toggle.tsx      ✅ Mover aquí
│
├── providers/                # Providers globales
│   ├── auth-provider.tsx     ✅ Mover aquí (o dejar en auth/)
│   ├── query-provider.tsx    ✅ Mover aquí
│   └── theme-provider.tsx    ✅ Mover aquí
│
└── ui/                       # Componentes UI base (shadcn)
    ├── alert.tsx
    ├── badge.tsx
    ├── button.tsx
    └── ... (resto de componentes UI)
```

---

## 🎨 Principios de Organización

### 1. **Modularidad por Feature**

Cada feature tiene su propia carpeta con todos sus componentes relacionados.

**Ventajas:**

- ✅ Fácil de encontrar componentes
- ✅ Fácil de eliminar/mover features completas
- ✅ Reduce acoplamiento entre módulos

### 2. **Componentes Pequeños y Enfocados**

Cada componente debe tener **una sola responsabilidad**.

**Regla:** Si un componente tiene más de 200 líneas, probablemente puede dividirse.

### 3. **Reutilización**

Componentes compartidos en `shared/` para evitar duplicación.

### 4. **Separación de Concerns**

**Cada archivo debe tener:**

- 📊 **Datos** (hooks de React Query)
- 🎨 **UI** (presentación)
- 🔧 **Lógica** (en servicios, no en componentes)

---

## 📦 Patrón de Componentes por Módulo

### Estructura Típica de un Módulo (ej: Clients)

```typescript
// ===== 1. MAIN COMPONENT (clients/client-management.tsx) =====
// Orquesta los subcomponentes, maneja el estado global del módulo
// 50-100 líneas máximo

export function ClientManagement() {
  const { data, isLoading } = useClientsQuery();
  const [filters, setFilters] = useState(...);

  return (
    <div>
      <PageHeader title="Clientes" />
      <ClientFilters filters={filters} onChange={setFilters} />
      <ClientStats clients={data} />
      <ClientList clients={filteredClients} />
    </div>
  );
}

// ===== 2. LIST COMPONENT (clients/client-list.tsx) =====
// Renderiza la tabla/lista, delega acciones
// 100-150 líneas máximo

export function ClientList({ clients, onEdit, onDelete }) {
  return (
    <DataTable
      data={clients}
      columns={clientColumns}
      renderRow={(client) => <ClientCard client={client} />}
    />
  );
}

// ===== 3. FORM COMPONENT (clients/client-form.tsx) =====
// Formulario de crear/editar
// 100-150 líneas máximo

export function ClientForm({ client, onSave, onCancel }) {
  const form = useForm(...);

  return (
    <Dialog>
      <form onSubmit={handleSubmit}>
        {/* campos del formulario */}
      </form>
    </Dialog>
  );
}

// ===== 4. CARD COMPONENT (clients/client-card.tsx) =====
// Vista de un cliente individual
// 30-50 líneas

export function ClientCard({ client }) {
  return (
    <Card>
      <CardHeader>{client.name}</CardHeader>
      <CardContent>
        {/* información del cliente */}
      </CardContent>
    </Card>
  );
}

// ===== 5. SHARED COMPONENTS =====
// Componentes genéricos reutilizables en múltiples módulos
```

---

## 🔄 Plan de Migración

### Fase 1: Infraestructura (1-2 días)

1. ✅ Crear estructura de carpetas
2. ✅ Crear componentes compartidos (`shared/`)
3. ✅ Mover providers a `providers/`
4. ✅ Actualizar imports en toda la app

### Fase 2: Refactorización por Módulo (1 módulo por día)

**Orden sugerido:**

1. **Dashboard** (más simple, buen punto de partida)
2. **Clients** (patrón CRUD estándar)
3. **Materials** (similar a Clients)
4. **Users** (similar a Clients)
5. **Tickets** (más complejo, items anidados)
6. **Cash** (similar a Tickets)
7. **Reports** (gráficos y visualizaciones)

**Para cada módulo:**

1. Identificar secciones lógicas
2. Crear subcomponentes
3. Extraer lógica a hooks/servicios
4. Probar que todo funcione
5. Limpiar código duplicado

### Fase 3: Optimización (1-2 días)

1. ✅ Identificar patrones duplicados
2. ✅ Crear componentes genéricos
3. ✅ Optimizar performance (memoización)
4. ✅ Documentar componentes

---

## 📝 Ejemplo de Refactorización

### ANTES: client-management.tsx (623 líneas)

```typescript
// ❌ TODO en un solo archivo
export function ClientManagement() {
  // 50 líneas de estado
  const [clients, setClients] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  // ... más estado

  // 100 líneas de lógica
  const handleAddClient = () => { ... };
  const handleEditClient = () => { ... };
  const handleDeleteClient = () => { ... };
  // ... más funciones

  // 400 líneas de JSX
  return (
    <div>
      {/* Filtros (50 líneas) */}
      {/* Estadísticas (80 líneas) */}
      {/* Tabla (150 líneas) */}
      {/* Dialog de formulario (150 líneas) */}
    </div>
  );
}
```

### DESPUÉS: Modularizado

```typescript
// ✅ clients/client-management.tsx (80 líneas)
export function ClientManagement() {
  const { data: clients, isLoading } = useClientsQuery();
  const [filters, setFilters] = useState({ search: "", type: "all" });

  const filteredClients = useFilteredClients(clients, filters);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestión de Clientes"
        action={<CreateClientButton />}
      />

      <ClientFilters filters={filters} onChange={setFilters} />
      <ClientStats clients={clients} />
      <ClientList clients={filteredClients} />
    </div>
  );
}

// ✅ clients/client-filters.tsx (60 líneas)
export function ClientFilters({ filters, onChange }) { ... }

// ✅ clients/client-stats.tsx (50 líneas)
export function ClientStats({ clients }) { ... }

// ✅ clients/client-list.tsx (120 líneas)
export function ClientList({ clients }) { ... }

// ✅ clients/client-form.tsx (150 líneas)
export function ClientForm({ client, onSave }) { ... }

// ✅ clients/client-card.tsx (40 líneas)
export function ClientCard({ client }) { ... }
```

**Resultado:**

- ✅ Componente principal: 623 líneas → 80 líneas
- ✅ 5 subcomponentes reutilizables
- ✅ Más fácil de mantener y testear
- ✅ Código más legible

---

## 🎯 Beneficios de la Nueva Estructura

### 1. **Mantenibilidad**

- ✅ Componentes pequeños y enfocados
- ✅ Fácil de encontrar y modificar código
- ✅ Cambios localizados (menos efectos colaterales)

### 2. **Reutilización**

- ✅ Componentes compartidos (`shared/`)
- ✅ Patrones consistentes entre módulos
- ✅ Menos código duplicado

### 3. **Testabilidad**

- ✅ Componentes pequeños más fáciles de testear
- ✅ Mocks más simples
- ✅ Tests más rápidos

### 4. **Colaboración**

- ✅ Múltiples desarrolladores pueden trabajar sin conflictos
- ✅ PRs más pequeños y revisables
- ✅ Onboarding más rápido

### 5. **Performance**

- ✅ Componentes más pequeños se re-renderizan menos
- ✅ Memoización más efectiva
- ✅ Code splitting más granular

---

## 🚀 Quick Start: Refactorizar Dashboard

Voy a crear el primer ejemplo completo para que veas el patrón.

**Siguiente paso:** ¿Quieres que empiece refactorizando el Dashboard como ejemplo?

---

**Última actualización:** Octubre 2025
