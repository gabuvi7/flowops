# Plan de Testing - Prensadora Marquez

**Fecha**: 3 de Abril de 2026
**Referencia**: `docs/ANALISIS_PROPUESTA_VS_IMPLEMENTACION.md` - Seccion "Testing Funcional - PENDIENTE"
**Objetivo**: Cubrir con tests automatizados toda la logica de negocio critica del sistema

---

## 1. ESTRATEGIA GENERAL

### Enfoque: Tests Unitarios sobre Logica de Negocio Pura

El codebase tiene una arquitectura favorable para testing: la logica de negocio esta separada en **servicios puros** (`lib/services/`) y **schemas de validacion** (`lib/validations/`) que no dependen de Supabase, React ni el DOM. Esto permite alcanzar alta cobertura con tests rapidos y sin infraestructura externa.

### Que testeamos

| Capa | Archivos | Justificacion |
|------|----------|---------------|
| Servicios de negocio | `lib/services/*.service.ts` | Calculos financieros, filtros, estadisticas -- errores aqui = impacto monetario directo |
| Validaciones Zod | `lib/validations/*.schema.ts` | Integridad de datos -- validan todo lo que entra a la BD |
| Permisos RBAC | `lib/permissions.ts` | Seguridad -- controlan acceso a todo el sistema |
| Utilidades | `lib/utils.ts` | Logica compartida de display |

### Que NO testeamos (y por que)

| Capa | Archivos | Razon |
|------|----------|-------|
| Componentes React | `components/**/*.tsx` | Requiere `@testing-library/react` + mocking extenso de Supabase/React Query. Alto costo, bajo valor relativo |
| Hooks de React Query | `hooks/queries/*.ts` | Son wrappers delgados sobre Supabase -- el valor real esta en los servicios que ya testeamos |
| SQL / Triggers | `scripts/*.sql` | Requieren un entorno Supabase de test. Se validan con testing manual |
| Export (CSV/PDF) | `export.service.ts` (parcial) | Las funciones de download dependen del DOM (`window`, `document`). Solo testeamos las funciones puras (`formatDataForExport`, `renameColumns`, `ExportPipeline.get()`) |
| E2E | - | Requiere Playwright/Cypress + staging. Recomendado post-produccion |

---

## 2. TECNOLOGIAS

### Framework de Testing: Vitest

| Aspecto | Eleccion | Razon |
|---------|----------|-------|
| **Test runner** | [Vitest](https://vitest.dev/) | Nativo TypeScript, compatible con path aliases de Next.js (`@/`), API compatible con Jest, muy rapido |
| **Assertions** | `vitest` (built-in, API estilo Chai/Jest) | `expect`, `toBe`, `toEqual`, `toThrow`, etc. |
| **Mocking** | `vi` (built-in de Vitest) | Para `Date`, funciones con side-effects |
| **Cobertura** | `@vitest/coverage-v8` | Reportes de cobertura nativos |

### Dependencias a instalar

```bash
npm install -D vitest @vitest/coverage-v8
```

### Configuracion necesaria

Archivo `vitest.config.ts` en la raiz del proyecto:

```typescript
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['__tests__/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['lib/services/**', 'lib/validations/**', 'lib/permissions.ts', 'lib/utils.ts'],
      reporter: ['text', 'html'],
      thresholds: {
        statements: 80,
        branches: 75,
        functions: 80,
        lines: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
```

Script en `package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  }
}
```

### Estructura de archivos de test

```
__tests__/
├── services/
│   ├── pricing.service.test.ts
│   ├── ticket.service.test.ts
│   ├── cash.service.test.ts
│   ├── dashboard.service.test.ts
│   ├── report.service.test.ts
│   └── export.service.test.ts
├── validations/
│   ├── ticket.schema.test.ts
│   ├── client.schema.test.ts
│   ├── material.schema.test.ts
│   ├── cash-movement.schema.test.ts
│   └── client-account.schema.test.ts
├── permissions.test.ts
└── utils.test.ts
```

---

## 3. SUITES DE TEST DETALLADAS

---

### PRIORIDAD 0 -- CRITICA (Calculos financieros + Seguridad)

Errores en estos modulos tienen impacto monetario directo o comprometen la seguridad del sistema.

---

#### 3.1 `pricing.service.test.ts` -- Calculos de Precios

**Archivo fuente**: `lib/services/pricing.service.ts`
**Funciones**: 8 | **Tests estimados**: ~22 | **Tiempo**: ~30 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Calcula total simple sin descuento | `calculateLineTotal` | `10 × 100 = 1000` |
| 2 | Calcula total con descuento 10% | `calculateLineTotal` | `10 × 100 - 10% = 900` |
| 3 | Descuento 100% retorna 0 | `calculateLineTotal` | Edge case: descuento maximo |
| 4 | Descuento 0% retorna subtotal | `calculateLineTotal` | Default sin descuento |
| 5 | Lanza error con cantidad negativa | `calculateLineTotal` | Validacion de negativos |
| 6 | Lanza error con precio negativo | `calculateLineTotal` | Validacion de negativos |
| 7 | Lanza error con descuento > 100 | `calculateLineTotal` | Validacion de rango |
| 8 | Calcula monto de descuento | `calculateDiscountAmount` | `10 × 100 × 10% = 100` |
| 9 | Calcula total multi-linea | `calculateMultiLineTotal` | Suma de 3 items con descuentos distintos |
| 10 | Multi-linea con array vacio | `calculateMultiLineTotal` | Retorna 0 |
| 11 | Multi-linea sin descuento usa default 0 | `calculateMultiLineTotal` | `discountPercentage` opcional |
| 12 | Calcula total descuentos multi-item | `calculateTotalDiscount` | Suma de descuentos individuales |
| 13 | Calcula comision 5% sobre 10000 | `calculateCommission` | `10000 × 5% = 500` |
| 14 | Comision 0% retorna 0 | `calculateCommission` | Edge case |
| 15 | Lanza error con monto negativo | `calculateCommission` | Validacion |
| 16 | Lanza error con comision > 100% | `calculateCommission` | Validacion |
| 17 | Formatea ARS correctamente | `formatCurrency` | `1234.56 → "$1.234,56"` |
| 18 | Formatea USD correctamente | `formatCurrency` | `1234.56 → "U$S1.234,56"` |
| 19 | Formatea numeros negativos | `formatCurrency` | Signo negativo correcto |
| 20 | Promedio ponderado simple | `calculateWeightedAverage` | `(100×10 + 120×5) / 15 = 106.67` |
| 21 | Promedio ponderado con array vacio | `calculateWeightedAverage` | Retorna 0 |
| 22 | Promedio ponderado con cantidad 0 | `calculateWeightedAverage` | Retorna 0 (sin division por cero) |
| 23 | Redondeo a 2 decimales | `roundToTwoDecimals` | `1.005 → 1.01`, `1.004 → 1` |

---

#### 3.2 `permissions.test.ts` -- Sistema RBAC

**Archivo fuente**: `lib/permissions.ts`
**Funciones**: 7 | **Tests estimados**: ~25 | **Tiempo**: ~25 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Administrador tiene todos los permisos | `hasPermission` | Verifica cada permiso del array |
| 2 | Operador tiene permisos operativos | `hasPermission` | CRUD clientes, materiales, boletas |
| 3 | Operador NO tiene permisos de admin | `hasPermission` | No puede crear/eliminar usuarios, no ve `dashboard:sensitive` |
| 4 | Consultor solo tiene permisos de lectura | `hasPermission` | Solo `view:*` basicos |
| 5 | Consultor NO tiene permisos financieros | `hasPermission` | No ve `view:clients:financials`, `view:cash:balances` |
| 6 | Consultor NO puede crear nada | `hasPermission` | Ningun `create:*` |
| 7 | Rol inexistente retorna false | `hasPermission` | Manejo de edge case |
| 8 | hasAnyPermission con al menos uno valido | `hasAnyPermission` | Operador: [`delete:users`, `view:clients`] → true |
| 9 | hasAnyPermission con ninguno valido | `hasAnyPermission` | Consultor: [`create:tickets`, `delete:clients`] → false |
| 10 | hasAllPermissions todos presentes | `hasAllPermissions` | Admin: [`view:dashboard`, `create:users`] → true |
| 11 | hasAllPermissions falta uno | `hasAllPermissions` | Operador: [`view:tickets`, `delete:users`] → false |
| 12 | getRolePermissions retorna array correcto | `getRolePermissions` | Administrador tiene 30+ permisos |
| 13 | getRolePermissions consultor < operador < admin | `getRolePermissions` | Validar cardinalidad |
| 14 | canWrite Administrador en clients | `canWrite` | true |
| 15 | canWrite Operador en clients | `canWrite` | true (tiene create+update) |
| 16 | canWrite Consultor en clients | `canWrite` | false |
| 17 | canWrite Operador en users | `canWrite` | false |
| 18 | canWrite Operador en cash | `canWrite` | true (tiene create:cash) |
| 19 | isReadOnly Consultor en clients | `isReadOnly` | true |
| 20 | isReadOnly Consultor en materials | `isReadOnly` | true |
| 21 | isReadOnly Operador en clients | `isReadOnly` | false (tiene write) |
| 22 | isReadOnly Admin en cualquier recurso | `isReadOnly` | false |
| 23 | Operador no puede exportar reportes | `hasPermission` | `export:reports` → false |
| 24 | Admin puede exportar reportes | `hasPermission` | `export:reports` → true |
| 25 | Operador no puede ver dashboard:sensitive | `hasPermission` | Comisiones y margenes ocultos |

---

#### 3.3 `ticket.schema.test.ts` -- Validacion de Boletas

**Archivo fuente**: `lib/validations/ticket.schema.ts`
**Schemas**: 7 | **Tests estimados**: ~28 | **Tiempo**: ~35 min

| # | Test | Schema | Que valida |
|---|------|--------|------------|
| 1 | Item valido pasa | `ticketItemSchema` | Datos correctos con line_total coherente |
| 2 | Item con line_total incorrecto falla | `ticketItemSchema` | `line_total != qty × price - discount` |
| 3 | Item con cantidad 0 falla | `ticketItemSchema` | `quantity` debe ser positivo |
| 4 | Item con precio negativo falla | `ticketItemSchema` | `unit_price >= 0` |
| 5 | Item con descuento > 100 falla | `ticketItemSchema` | `discount_percentage <= 100` |
| 6 | Item con material_id invalido falla | `ticketItemSchema` | Debe ser UUID |
| 7 | Boleta valida pasa | `createTicketSchema` | Todos los campos correctos |
| 8 | Boleta con tipo invalido falla | `createTicketSchema` | Solo "ingreso" o "egreso" |
| 9 | Boleta con moneda invalida falla | `createTicketSchema` | Solo "ARS" o "USD" |
| 10 | Boleta con total negativo falla | `createTicketSchema` | `total_amount` positivo |
| 11 | Notas > 500 caracteres falla | `createTicketSchema` | Limite de longitud |
| 12 | Boleta con items valida pasa | `createTicketWithItemsSchema` | ticketData + items coherentes |
| 13 | Subtotal no coincide con items falla | `createTicketWithItemsSchema` | Refinement: suma de line_totals |
| 14 | Total no coincide con subtotal-descuento falla | `createTicketWithItemsSchema` | Refinement: total_amount |
| 15 | Sin items falla | `createTicketWithItemsSchema` | Minimo 1 item |
| 16 | Mas de 50 items falla | `createTicketWithItemsSchema` | Maximo 50 items |
| 17 | Cambio estado a pagada sin fecha falla | `updateTicketStatusSchema` | Refinement: payment_date requerido |
| 18 | Cambio estado a pagada con fecha pasa | `updateTicketStatusSchema` | Datos correctos |
| 19 | Cambio estado a cancelada sin fecha pasa | `updateTicketStatusSchema` | No requiere payment_date |
| 20 | Cancelacion con motivo < 10 chars falla | `cancelTicketSchema` | Minimo 10 caracteres |
| 21 | Cancelacion con motivo > 500 chars falla | `cancelTicketSchema` | Maximo 500 caracteres |
| 22 | Cancelacion valida pasa | `cancelTicketSchema` | Todos los campos correctos |
| 23 | Update schema valido pasa | `updateTicketWithItemsSchema` | ticketId UUID + datos + items |
| 24 | Update sin ticketId falla | `updateTicketWithItemsSchema` | UUID requerido |
| 25 | validateTicket lanza en datos invalidos | `validateTicket` | `.parse()` throw |
| 26 | safeValidateTicket retorna error en invalidos | `safeValidateTicket` | `.safeParse()` success=false |
| 27 | safeValidateTicket retorna data en validos | `safeValidateTicket` | `.safeParse()` success=true |
| 28 | Tolerancia decimal en line_total | `ticketItemSchema` | Diferencia < 0.01 aceptada |

---

### PRIORIDAD 1 -- ALTA (Logica de negocio core)

---

#### 3.4 `ticket.service.test.ts` -- Logica de Boletas

**Archivo fuente**: `lib/services/ticket.service.ts`
**Funciones**: 9 | **Tests estimados**: ~24 | **Tiempo**: ~30 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Genera numero ingreso desde vacio | `generateTicketNumber` | Retorna "00004148" (startingNumber+1) |
| 2 | Genera numero ingreso desde existentes | `generateTicketNumber` | Max existente + 1, padding 8 |
| 3 | Genera numero egreso desde vacio | `generateTicketNumber` | Retorna "001628" (startingNumber+1) |
| 4 | Genera numero egreso desde existentes | `generateTicketNumber` | Max existente + 1, padding 6 |
| 5 | Maneja numeros no consecutivos | `generateTicketNumber` | Usa el maximo, no el ultimo |
| 6 | Valida numero ingreso correcto (8 digitos) | `isValidTicketNumber` | "00004150" → true |
| 7 | Invalida numero ingreso corto | `isValidTicketNumber` | "4150" → false |
| 8 | Invalida numero con letras | `isValidTicketNumber` | "0000ABCD" → false |
| 9 | Valida numero egreso correcto (6 digitos) | `isValidTicketNumber` | "001628" → true |
| 10 | Boleta pendiente > 30 dias es overdue | `isTicketOverdue` | Fecha 31 dias atras → true |
| 11 | Boleta pendiente < 30 dias no es overdue | `isTicketOverdue` | Fecha 29 dias atras → false |
| 12 | Boleta pagada nunca es overdue | `isTicketOverdue` | status "pagada" → false |
| 13 | Boleta cancelada nunca es overdue | `isTicketOverdue` | status "cancelada" → false |
| 14 | Threshold personalizado funciona | `isTicketOverdue` | daysThreshold=10, 11 dias → true |
| 15 | Calcula antiguedad correctamente | `getTicketAge` | Fecha 5 dias atras → 5 |
| 16 | Filtra por tipo | `filterTickets` | Solo ingreso o solo egreso |
| 17 | Filtra por estado | `filterTickets` | Solo pendientes |
| 18 | Filtra por moneda | `filterTickets` | Solo ARS |
| 19 | Filtra por cliente | `filterTickets` | clientId especifico |
| 20 | Filtra por rango de fechas | `filterTickets` | dateFrom + dateTo |
| 21 | Filtro "all" no filtra | `filterTickets` | type="all" retorna todos |
| 22 | Resumen cuenta totales correctos | `getTicketsSummary` | pending/paid/cancelled counts + montos ARS/USD |
| 23 | Stats calcula ventas/compras/comisiones | `calculateTicketStats` | Totales por tipo, moneda, estado |
| 24 | Formateo tipo y estado | `formatTicketType`, `formatTicketStatus`, `getStatusBadgeColor` | Labels y colores correctos |

---

#### 3.5 `cash.service.test.ts` -- Logica de Caja

**Archivo fuente**: `lib/services/cash.service.ts`
**Funciones**: 11 | **Tests estimados**: ~22 | **Tiempo**: ~25 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Ingreso retorna positivo | `calculateBalanceChange` | ingreso, 1000 → 1000 |
| 2 | Egreso retorna negativo | `calculateBalanceChange` | egreso, 1000 → -1000 |
| 3 | Transferencia retorna 0 | `calculateBalanceChange` | transferencia, 1000 → 0 |
| 4 | Monto negativo lanza error | `calculateBalanceChange` | Validacion |
| 5 | Tipo invalido lanza error | `calculateBalanceChange` | Tipo no reconocido |
| 6 | Actualiza balance con ingreso | `updateBalance` | 5000 + ingreso 1000 → 6000 |
| 7 | Actualiza balance con egreso | `updateBalance` | 5000 + egreso 1000 → 4000 |
| 8 | Calcula balance ARS correctamente | `calculateCurrencyBalance` | Mix de ingresos/egresos ARS |
| 9 | Ignora movimientos de otra moneda | `calculateCurrencyBalance` | ARS ignora USD y viceversa |
| 10 | Balance con array vacio | `calculateCurrencyBalance` | Retorna 0 |
| 11 | Filtra por tipo de movimiento | `filterCashMovements` | Solo ingresos |
| 12 | Filtra por moneda | `filterCashMovements` | Solo USD |
| 13 | Filtra por categoria | `filterCashMovements` | "Comisiones" |
| 14 | Filtra por rango de fechas | `filterCashMovements` | dateFrom + dateTo |
| 15 | Stats periodo: ingresos y egresos ARS | `calculatePeriodStats` | income, expenses, net, count |
| 16 | Stats periodo con array vacio | `calculatePeriodStats` | Todo en 0 |
| 17 | Stats por categoria agrupa bien | `calculateCategoryStats` | Categorias con income/expenses/count |
| 18 | Movimientos por fecha ordenados | `getMovementsByDate` | Agrupados y sorted por fecha |
| 19 | Categoria valida | `isValidCategory` | "Comisiones" → true |
| 20 | Categoria invalida | `isValidCategory` | "Inventada" → false |
| 21 | Fondos suficientes | `hasSufficientFunds` | 5000, 3000 → true |
| 22 | Fondos insuficientes | `hasSufficientFunds` | 5000, 7000 → false |

---

### PRIORIDAD 2 -- MEDIA (Reportes, dashboard, validaciones complementarias)

---

#### 3.6 `dashboard.service.test.ts` -- Logica de Dashboard

**Archivo fuente**: `lib/services/dashboard.service.ts`
**Funciones**: 10 | **Tests estimados**: ~18 | **Tiempo**: ~25 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Balance ARS correcto | `calculateCashBalance` | Suma ingresos - egresos |
| 2 | Balance USD correcto | `calculateCashBalance` | Ignora ARS |
| 3 | Cuenta materiales con stock bajo | `countLowStockMaterials` | stock <= min_stock y activos |
| 4 | Ignora materiales inactivos | `countLowStockMaterials` | is_active=false no cuenta |
| 5 | Low stock ordenados por criticidad | `getLowStockMaterials` | Mas criticos primero |
| 6 | Low stock respeta limit | `getLowStockMaterials` | limit=3 retorna max 3 |
| 7 | Cuenta clientes activos | `countActiveClients` | Filtra is_active |
| 8 | Porcentaje cambio positivo | `calculatePercentageChange` | 150 vs 100 → 50% |
| 9 | Porcentaje cambio negativo | `calculatePercentageChange` | 50 vs 100 → -50% |
| 10 | Porcentaje cambio desde 0 | `calculatePercentageChange` | 100 vs 0 → 100% |
| 11 | Porcentaje cambio 0 a 0 | `calculatePercentageChange` | 0 vs 0 → 0% |
| 12 | Formatea porcentaje positivo | `formatPercentageChange` | 50 → "+50.0%" |
| 13 | Formatea porcentaje negativo | `formatPercentageChange` | -25.5 → "-25.5%" |
| 14 | Trend icon up/down | `getTrendIcon` | >=0 → "up", <0 → "down" |
| 15 | Dashboard stats integrado | `calculateDashboardStats` | Todas las metricas con datos mixtos |
| 16 | Transacciones recientes ordenadas | `getRecentTransactions` | Mas recientes primero, respeta limit |
| 17 | Transacciones con multi-item muestran "N materiales" | `getRecentTransactions` | 3 items → "3 materiales" |
| 18 | countTodayTickets excluye canceladas | `countTodayTickets` | Solo cuenta no-canceladas de hoy |

---

#### 3.7 `report.service.test.ts` -- Logica de Reportes

**Archivo fuente**: `lib/services/report.service.ts`
**Funciones**: 7 | **Tests estimados**: ~14 | **Tiempo**: ~20 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Stats resumen correctos | `calculateSummaryStats` | totalTransactions, activeClients, lowStock, pending |
| 2 | Filtra tickets por rango de fechas | `filterTicketsByDateRange` | Solo tickets dentro del rango |
| 3 | Filtra movimientos por rango de fechas | `filterCashMovementsByDateRange` | Solo movimientos dentro del rango |
| 4 | Datos diarios agrupados y ordenados | `getDailyMovementData` | income/expenses/net por dia |
| 5 | Datos diarios filtrados por moneda | `getDailyMovementData` | Solo ARS o solo USD |
| 6 | Distribucion por categoria | `getCategoryDistribution` | Ordenada por total descendente |
| 7 | Categorias normalizadas | `getCategoryDistribution` | "ajuste" → "Ajuste por cancelacion" |
| 8 | Materiales ordenados por stock (most) | `getMaterialsData` | Mas stock primero |
| 9 | Materiales ordenados por stock (least) | `getMaterialsData` | Menos stock primero |
| 10 | Materiales con limit | `getMaterialsData` | Respeta limit |
| 11 | Materiales excluye inactivos | `getMaterialsData` | is_active=false no aparece |
| 12 | Clientes por transacciones | `getClientsData` | Ordenados por cantidad de tickets |
| 13 | Clientes por monto facturado | `getClientsData` | sortBy="monto" |
| 14 | Clientes por saldo cuenta corriente | `getClientsData` | sortBy="saldo" (usa abs) |

---

#### 3.8 `export.service.test.ts` -- Pipeline de Exportacion (funciones puras)

**Archivo fuente**: `lib/services/export.service.ts`
**Funciones testables**: 4 | **Tests estimados**: ~10 | **Tiempo**: ~15 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Formatea null/undefined como "" | `formatDataForExport` | Valores vacios |
| 2 | Formatea booleanos como Si/No | `formatDataForExport` | true → "Si", false → "No" |
| 3 | Usa formatter custom si existe | `formatDataForExport` | Override por columna |
| 4 | Renombra columnas correctamente | `renameColumns` | Mapeo tecnico → español |
| 5 | Renombra: columna sin mapeo queda igual | `renameColumns` | Fallback al key original |
| 6 | Pipeline: transform encadenado | `ExportPipeline.get()` | Multiples transformaciones |
| 7 | Pipeline: filter + select | `ExportPipeline.get()` | Filtra filas y columnas |
| 8 | Pipeline: rename + format | `ExportPipeline.get()` | Combina renombrado y formateo |
| 9 | Pipeline: data vacia retorna vacio | `ExportPipeline.get()` | Edge case |
| 10 | createExportPipeline crea instancia | `createExportPipeline` | Retorna ExportPipeline |

---

#### 3.9 `client.schema.test.ts` -- Validacion de Clientes

**Archivo fuente**: `lib/validations/client.schema.ts`
**Tests estimados**: ~15 | **Tiempo**: ~20 min

| # | Test | Schema | Que valida |
|---|------|--------|------------|
| 1 | Persona fisica valida pasa | `createClientSchema` | first_name + last_name requeridos |
| 2 | Persona juridica valida pasa | `createClientSchema` | business_name requerido |
| 3 | Particular valido pasa | `createClientSchema` | Sin campos extra requeridos |
| 4 | Persona fisica sin nombre falla | `createClientSchema` | Refinement: first_name requerido |
| 5 | Persona fisica sin apellido falla | `createClientSchema` | Refinement: last_name requerido |
| 6 | Persona juridica sin razon social falla | `createClientSchema` | Refinement: business_name requerido |
| 7 | DNI 8 digitos pasa | `createClientSchema` | "12345678" |
| 8 | CUIT formato XX-XXXXXXXX-X pasa | `createClientSchema` | "20-12345678-9" |
| 9 | CUIT 11 digitos se auto-formatea | `createClientSchema` | "20123456789" → "20-12345678-9" |
| 10 | Documento invalido falla | `createClientSchema` | "123" |
| 11 | Telefono valido pasa | `createClientSchema` | "+54 11 1234-5678" |
| 12 | Telefono invalido falla | `createClientSchema` | "123" (muy corto) |
| 13 | Comision > 100% falla | `createClientSchema` | commission_rate max 100 |
| 14 | Comision negativa falla | `createClientSchema` | commission_rate min 0 |
| 15 | Busqueda < 2 caracteres falla | `searchClientSchema` | query minimo 2 |

---

#### 3.10 `material.schema.test.ts` -- Validacion de Materiales

**Archivo fuente**: `lib/validations/material.schema.ts`
**Tests estimados**: ~12 | **Tiempo**: ~15 min

| # | Test | Schema | Que valida |
|---|------|--------|------------|
| 1 | Material valido pasa | `createMaterialSchema` | Todos los campos correctos |
| 2 | Sin precio de compra falla | `createMaterialSchema` | Al menos un precio compra > 0 |
| 3 | Sin precio de venta falla | `createMaterialSchema` | Al menos un precio venta > 0 |
| 4 | Solo precio ARS pasa | `createMaterialSchema` | USD puede ser 0 |
| 5 | Solo precio USD pasa | `createMaterialSchema` | ARS puede ser 0 |
| 6 | Nombre < 2 chars falla | `createMaterialSchema` | Minimo 2 caracteres |
| 7 | Nombre > 100 chars falla | `createMaterialSchema` | Maximo 100 caracteres |
| 8 | Unidad invalida falla | `createMaterialSchema` | Solo kg, ton, unidad, metro |
| 9 | Stock negativo falla | `createMaterialSchema` | current_stock >= 0 |
| 10 | Margen > 1000 falla | `createMaterialSchema` | margin_percentage max 1000 |
| 11 | Update parcial pasa | `updateMaterialSchema` | Solo campos presentes se validan |
| 12 | Update stock con UUID invalido falla | `updateStockSchema` | id debe ser UUID |

---

#### 3.11 `cash-movement.schema.test.ts` -- Validacion de Movimientos de Caja

**Archivo fuente**: `lib/validations/cash-movement.schema.ts`
**Tests estimados**: ~12 | **Tiempo**: ~15 min

| # | Test | Schema | Que valida |
|---|------|--------|------------|
| 1 | Movimiento valido pasa | `createCashMovementSchema` | Todos los campos correctos |
| 2 | Monto 0 falla | `createCashMovementSchema` | Debe ser positivo |
| 3 | Monto negativo falla | `createCashMovementSchema` | Debe ser positivo |
| 4 | Monto con 3 decimales falla | `createCashMovementSchema` | Maximo 2 decimales |
| 5 | Monto con 2 decimales pasa | `createCashMovementSchema` | 100.50 valido |
| 6 | Descripcion < 5 chars falla | `createCashMovementSchema` | Minimo 5 caracteres |
| 7 | Descripcion > 500 chars falla | `createCashMovementSchema` | Maximo 500 caracteres |
| 8 | Tipo invalido falla | `createCashMovementSchema` | Solo ingreso/egreso |
| 9 | Categoria custom pasa | `createCashMovementSchema` | String >= 2 chars como alternativa |
| 10 | Periodo con fecha inicio > fin falla | `getMovementsByPeriodSchema` | Refinement: start <= end |
| 11 | Periodo con formato YYYY-MM-DD pasa | `getMovementsByPeriodSchema` | Acepta ambos formatos |
| 12 | Stats con fechas opcionales pasa | `getCashStatsSchema` | Ambas fechas opcionales |

---

#### 3.12 `client-account.schema.test.ts` -- Validacion Cuenta Corriente

**Archivo fuente**: `lib/validations/client-account.schema.ts`
**Tests estimados**: ~8 | **Tiempo**: ~10 min

| # | Test | Schema | Que valida |
|---|------|--------|------------|
| 1 | Pago valido pasa | `createClientPaymentSchema` | Todos los campos correctos |
| 2 | Pago sin client_id falla | `createClientPaymentSchema` | UUID requerido |
| 3 | Monto 0 falla | `createClientPaymentSchema` | Debe ser positivo |
| 4 | Descripcion < 5 chars falla | `createClientPaymentSchema` | Minimo 5 |
| 5 | Moneda invalida falla | `createClientPaymentSchema` | Solo ARS/USD |
| 6 | Filtro con todos los campos pasa | `filterClientMovementsSchema` | Todos opcionales excepto client_id |
| 7 | Filtro sin client_id falla | `filterClientMovementsSchema` | UUID requerido |
| 8 | Movimiento schema valida estructura | `clientAccountMovementSchema` | Respuesta completa |

---

#### 3.13 `utils.test.ts` -- Utilidades

**Archivo fuente**: `lib/utils.ts`
**Tests estimados**: ~6 | **Tiempo**: ~5 min

| # | Test | Funcion | Que valida |
|---|------|---------|------------|
| 1 | Persona fisica muestra nombre completo | `getClientDisplayName` | "Juan Perez" |
| 2 | Persona juridica muestra razon social | `getClientDisplayName` | "Metalurgica SA" |
| 3 | Particular muestra "Cliente Particular" | `getClientDisplayName` | Texto fijo |
| 4 | null retorna "Sin cliente" | `getClientDisplayName` | Manejo de null |
| 5 | undefined retorna "Sin cliente" | `getClientDisplayName` | Manejo de undefined |
| 6 | Persona fisica sin nombre retorna "Sin nombre" | `getClientDisplayName` | Campos vacios |

---

## 4. RESUMEN DE ESTIMACIONES

| Prioridad | Suite | Tests | Tiempo Est. |
|-----------|-------|-------|-------------|
| **P0** | `pricing.service.test.ts` | 23 | 30 min |
| **P0** | `permissions.test.ts` | 25 | 25 min |
| **P0** | `ticket.schema.test.ts` | 28 | 35 min |
| **P1** | `ticket.service.test.ts` | 24 | 30 min |
| **P1** | `cash.service.test.ts` | 22 | 25 min |
| **P2** | `dashboard.service.test.ts` | 18 | 25 min |
| **P2** | `report.service.test.ts` | 14 | 20 min |
| **P2** | `export.service.test.ts` | 10 | 15 min |
| **P2** | `client.schema.test.ts` | 15 | 20 min |
| **P2** | `material.schema.test.ts` | 12 | 15 min |
| **P2** | `cash-movement.schema.test.ts` | 12 | 15 min |
| **P2** | `client-account.schema.test.ts` | 8 | 10 min |
| **P2** | `utils.test.ts` | 6 | 5 min |
| - | **Setup (Vitest + config)** | - | 15 min |
| | **TOTAL** | **~217** | **~4.75 hrs** |

### Por prioridad

| Bloque | Tests | Tiempo | Cobertura |
|--------|-------|--------|-----------|
| Setup | - | 15 min | - |
| P0 (Critica) | 76 | 1.5 hrs | Calculos financieros, seguridad RBAC, validacion de boletas |
| P1 (Alta) | 46 | ~1 hr | Logica de boletas, caja bi-monetaria |
| P2 (Media) | 95 | ~2 hrs | Dashboard, reportes, exportacion, validaciones complementarias |
| **Total** | **~217** | **~4.75 hrs** | Toda la logica de negocio pura |

---

## 5. CRITERIOS DE EXITO

| Metrica | Objetivo |
|---------|----------|
| Tests pasando | 100% (0 fallos) |
| Cobertura de statements | >= 80% en archivos target |
| Cobertura de branches | >= 75% en archivos target |
| Cobertura de functions | >= 80% en archivos target |
| Tiempo de ejecucion total | < 10 segundos |

---

## 6. ORDEN DE IMPLEMENTACION RECOMENDADO

1. **Setup**: Instalar Vitest, crear `vitest.config.ts`, agregar scripts a `package.json`
2. **P0 - pricing.service**: Empezar por el mas simple y de mayor impacto financiero
3. **P0 - permissions**: RBAC completo
4. **P0 - ticket.schema**: Validaciones del recurso mas critico
5. **P1 - ticket.service**: Logica de boletas
6. **P1 - cash.service**: Logica de caja
7. **P2 - Resto**: Dashboard, reportes, export, validaciones restantes, utils

---

## 7. CONSIDERACIONES TECNICAS

### Mocking de `Date`

Funciones como `isTicketOverdue`, `countTodayTickets`, `calculateTodaySales` dependen de `new Date()`. Usaremos `vi.useFakeTimers()` para controlar la fecha en tests:

```typescript
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-04-03T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})
```

### Datos de test (fixtures)

Crearemos factories minimas para generar datos de test tipados:

```typescript
function createMockTicket(overrides?: Partial<Ticket>): Ticket {
  return {
    id: crypto.randomUUID(),
    ticket_number: '00004150',
    ticket_type: 'egreso',
    status: 'pendiente',
    currency: 'ARS',
    total_amount: 1000,
    // ...defaults
    ...overrides,
  }
}
```

### Import aliases

`vitest.config.ts` configura `@/` como alias para que los imports de los servicios funcionen sin cambios.

### Sin dependencia de Supabase

Ninguno de los tests requiere conexion a Supabase. Todos los servicios reciben datos como parametros (funciones puras) y los schemas de Zod son validaciones en memoria.

---

**Proximos pasos**: Aprobar el plan e implementar los tests en el orden descrito.
