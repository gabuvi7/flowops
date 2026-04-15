import { describe, it, expect } from "vitest";
import type { Database } from "@/types/database";
import {
  calculateSummaryStats,
  filterTicketsByDateRange,
  filterCashMovementsByDateRange,
  getDailyMovementData,
  getCategoryDistribution,
  getMaterialsData,
  getClientsData,
} from "@/lib/services/report.service";

type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
type Material = Database["public"]["Tables"]["materials"]["Row"];
type Client = Database["public"]["Tables"]["clients"]["Row"];
type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"];

function createMockTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: crypto.randomUUID(),
    ticket_number: "T-001",
    ticket_type: "ingreso",
    status: "pagada",
    currency: "ARS",
    subtotal: 1000,
    discount_percentage: 0,
    discount_amount: 0,
    total_amount: 1000,
    client_id: null,
    commission_amount: 0,
    payment_date: null,
    notes: null,
    created_by: null,
    created_at: "2026-04-01T10:00:00Z",
    updated_at: "2026-04-01T10:00:00Z",
    ...overrides,
  };
}

function createMockMaterial(overrides: Partial<Material> = {}): Material {
  return {
    id: crypto.randomUUID(),
    name: "Material base",
    category: "chatarra",
    unit: "kg",
    current_stock: 100,
    min_stock: 10,
    avg_purchase_price_ars: 50,
    avg_purchase_price_usd: 0.05,
    current_sale_price_ars: 80,
    current_sale_price_usd: 0.08,
    margin_percentage: 10,
    is_active: true,
    created_at: "2026-04-01T10:00:00Z",
    updated_at: "2026-04-01T10:00:00Z",
    ...overrides,
  };
}

function createMockClient(overrides: Partial<Client> = {}): Client {
  return {
    id: crypto.randomUUID(),
    client_type: "particular",
    person_type: "persona_fisica",
    first_name: "Juan",
    last_name: "Pérez",
    business_name: null,
    document_type: "DNI",
    document_number: "12345678",
    phone: null,
    email: null,
    address: null,
    is_special: false,
    commission_rate: 0,
    commission_contact_name: null,
    current_account_balance_ars: 0,
    current_account_balance_usd: 0,
    is_active: true,
    created_at: "2026-04-01T10:00:00Z",
    updated_at: "2026-04-01T10:00:00Z",
    ...overrides,
  };
}

function createMockMovement(overrides: Partial<CashMovement> = {}): CashMovement {
  return {
    id: crypto.randomUUID(),
    movement_type: "ingreso",
    category: "Venta de materiales",
    currency: "ARS",
    amount: 100,
    description: "Movimiento test",
    ticket_id: null,
    created_by: null,
    created_at: "2026-04-01T12:00:00Z",
    ...overrides,
  };
}

describe("calculateSummaryStats", () => {
  it("Stats resumen correctos", () => {
    const tickets = [
      createMockTicket({ status: "pendiente", currency: "ARS", total_amount: 100 }),
      createMockTicket({ status: "pendiente", currency: "USD", total_amount: 200 }),
      createMockTicket({ status: "pagada", currency: "ARS", total_amount: 999 }),
    ];
    const materials = [
      createMockMaterial({ current_stock: 2, min_stock: 10 }),
      createMockMaterial({ current_stock: 50, min_stock: 10 }),
    ];
    const clients = [
      createMockClient({ is_active: true }),
      createMockClient({ is_active: true }),
      createMockClient({ is_active: false }),
    ];
    expect(calculateSummaryStats(tickets, materials, clients)).toEqual({
      totalTransactions: 3,
      activeClients: 2,
      materialsInStock: 2,
      lowStockItems: 1,
      pendingPaymentsARS: 100,
      pendingPaymentsUSD: 200,
    });
  });
});

describe("filterTicketsByDateRange", () => {
  it("Filtra tickets por rango de fechas", () => {
    const tickets = [
      createMockTicket({ created_at: "2026-01-15T08:00:00Z" }),
      createMockTicket({ created_at: "2026-02-01T08:00:00Z" }),
      createMockTicket({ created_at: "2026-03-10T08:00:00Z" }),
    ];
    const filtered = filterTicketsByDateRange(tickets, "2026-02-01", "2026-03-01");
    expect(filtered).toHaveLength(1);
    expect(filtered[0].created_at).toBe("2026-02-01T08:00:00Z");
  });
});

describe("filterCashMovementsByDateRange", () => {
  it("Filtra movimientos por rango de fechas", () => {
    const movements = [
      createMockMovement({ created_at: "2026-01-10T10:00:00Z" }),
      createMockMovement({ created_at: "2026-02-15T10:00:00Z" }),
      createMockMovement({ created_at: "2026-02-20T10:00:00Z" }),
    ];
    const filtered = filterCashMovementsByDateRange(
      movements,
      "2026-02-01",
      "2026-02-28"
    );
    expect(filtered).toHaveLength(2);
  });
});

describe("getDailyMovementData", () => {
  it("Datos diarios agrupados y ordenados", () => {
    const movements = [
      createMockMovement({
        movement_type: "ingreso",
        amount: 100,
        created_at: "2026-04-02T10:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        amount: 40,
        created_at: "2026-04-01T10:00:00Z",
      }),
      createMockMovement({
        movement_type: "ingreso",
        amount: 60,
        created_at: "2026-04-01T14:00:00Z",
      }),
    ];
    const daily = getDailyMovementData(movements);
    expect(daily).toEqual([
      { date: "2026-04-01", income: 60, expenses: 40, net: 20 },
      { date: "2026-04-02", income: 100, expenses: 0, net: 100 },
    ]);
  });

  it("Datos diarios filtrados por moneda", () => {
    const movements = [
      createMockMovement({
        currency: "USD",
        movement_type: "ingreso",
        amount: 50,
        created_at: "2026-04-01T10:00:00Z",
      }),
      createMockMovement({
        currency: "ARS",
        movement_type: "ingreso",
        amount: 999,
        created_at: "2026-04-01T11:00:00Z",
      }),
    ];
    const daily = getDailyMovementData(movements, "USD");
    expect(daily).toEqual([
      { date: "2026-04-01", income: 50, expenses: 0, net: 50 },
    ]);
  });
});

describe("getCategoryDistribution", () => {
  it("Distribucion por categoria", () => {
    const movements = [
      createMockMovement({
        category: "Cat Alfa",
        movement_type: "ingreso",
        amount: 80,
      }),
      createMockMovement({
        category: "Cat Alfa",
        movement_type: "egreso",
        amount: 20,
      }),
      createMockMovement({
        category: "Cat Beta",
        movement_type: "ingreso",
        amount: 30,
      }),
    ];
    const dist = getCategoryDistribution(movements);
    const alfa = dist.find((d) => d.category === "Cat Alfa");
    const beta = dist.find((d) => d.category === "Cat Beta");
    expect(alfa).toMatchObject({
      category: "Cat Alfa",
      income: 80,
      expenses: 20,
      total: 100,
    });
    expect(beta).toMatchObject({
      category: "Cat Beta",
      income: 30,
      expenses: 0,
      total: 30,
    });
  });

  it("Categorias ordenadas por total descendente", () => {
    const movements = [
      createMockMovement({
        category: "Baja",
        movement_type: "ingreso",
        amount: 10,
      }),
      createMockMovement({
        category: "Alta",
        movement_type: "ingreso",
        amount: 500,
      }),
    ];
    const dist = getCategoryDistribution(movements);
    expect(dist.map((d) => d.category)).toEqual(["Alta", "Baja"]);
  });
});

describe("getMaterialsData", () => {
  it("Materiales ordenados por stock (most)", () => {
    const materials = [
      createMockMaterial({ name: "A", current_stock: 10 }),
      createMockMaterial({ name: "B", current_stock: 30 }),
      createMockMaterial({ name: "C", current_stock: 20 }),
    ];
    const rows = getMaterialsData(materials, { sort: "most" });
    expect(rows.map((r) => r.material)).toEqual(["B", "C", "A"]);
  });

  it("Materiales ordenados por stock (least)", () => {
    const materials = [
      createMockMaterial({ name: "A", current_stock: 10 }),
      createMockMaterial({ name: "B", current_stock: 30 }),
      createMockMaterial({ name: "C", current_stock: 20 }),
    ];
    const rows = getMaterialsData(materials, { sort: "least" });
    expect(rows.map((r) => r.material)).toEqual(["A", "C", "B"]);
  });

  it("Materiales con limit", () => {
    const materials = [
      createMockMaterial({ name: "A", current_stock: 5 }),
      createMockMaterial({ name: "B", current_stock: 50 }),
      createMockMaterial({ name: "C", current_stock: 25 }),
    ];
    const rows = getMaterialsData(materials, { sort: "most", limit: 2 });
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.material)).toEqual(["B", "C"]);
  });

  it("Materiales excluye inactivos", () => {
    const materials = [
      createMockMaterial({ name: "Activo", is_active: true, current_stock: 1 }),
      createMockMaterial({ name: "Inactivo", is_active: false, current_stock: 999 }),
    ];
    const rows = getMaterialsData(materials);
    expect(rows).toHaveLength(1);
    expect(rows[0].material).toBe("Activo");
  });
});

describe("getClientsData", () => {
  it("Clientes por transacciones", () => {
    const c1 = createMockClient({ id: "client-1" });
    const c2 = createMockClient({ id: "client-2" });
    const tickets = [
      createMockTicket({ client_id: "client-1" }),
      createMockTicket({ client_id: "client-1" }),
      createMockTicket({ client_id: "client-1" }),
      createMockTicket({ client_id: "client-2" }),
    ];
    const rows = getClientsData([c1, c2], tickets);
    expect(rows[0].transacciones).toBe(3);
    expect(rows[1].transacciones).toBe(1);
  });

  it("Clientes por monto facturado", () => {
    const c1 = createMockClient({ id: "client-1" });
    const c2 = createMockClient({ id: "client-2" });
    const tickets = [
      createMockTicket({
        client_id: "client-1",
        currency: "ARS",
        total_amount: 100,
      }),
      createMockTicket({
        client_id: "client-2",
        currency: "ARS",
        total_amount: 500,
      }),
    ];
    const rows = getClientsData([c1, c2], tickets, { sortBy: "monto" });
    expect(rows[0].facturadoARS).toBe(500);
    expect(rows[1].facturadoARS).toBe(100);
  });

  it("Clientes por saldo cuenta corriente", () => {
    const c1 = createMockClient({
      id: "client-1",
      current_account_balance_ars: 10,
      current_account_balance_usd: 0,
    });
    const c2 = createMockClient({
      id: "client-2",
      current_account_balance_ars: -100,
      current_account_balance_usd: 50,
    });
    const rows = getClientsData([c1, c2], [], { sortBy: "saldo" });
    expect(rows[0].saldoCtaCteARS).toBe(-100);
    expect(rows[0].saldoCtaCteUSD).toBe(50);
  });
});
