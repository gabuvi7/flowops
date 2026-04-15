import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Database } from "@/types/database";
import {
  calculateCashBalance,
  countLowStockMaterials,
  getLowStockMaterials,
  countActiveClients,
  countTodayTickets,
  getRecentTransactions,
  calculateDashboardStats,
  calculatePercentageChange,
  formatPercentageChange,
  getTrendIcon,
} from "@/lib/services/dashboard.service";

type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"];
type Material = Database["public"]["Tables"]["materials"]["Row"];
type Client = Database["public"]["Tables"]["clients"]["Row"];
type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
type TicketItem = Database["public"]["Tables"]["ticket_items"]["Row"];

function createMockMovement(
  overrides: Partial<CashMovement> = {}
): CashMovement {
  return {
    id: crypto.randomUUID(),
    movement_type: "ingreso",
    category: "Venta Material",
    currency: "ARS",
    amount: 100,
    description: "Test",
    ticket_id: null,
    created_by: null,
    created_at: "2026-04-03T12:00:00Z",
    ...overrides,
  };
}

function createMockMaterial(overrides: Partial<Material> = {}): Material {
  return {
    id: crypto.randomUUID(),
    name: "Material",
    category: "General",
    unit: "kg",
    current_stock: 100,
    min_stock: 10,
    avg_purchase_price_ars: 0,
    avg_purchase_price_usd: 0,
    current_sale_price_ars: 0,
    current_sale_price_usd: 0,
    margin_percentage: 0,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function createMockClient(overrides: Partial<Client> = {}): Client {
  return {
    id: crypto.randomUUID(),
    client_type: "particular",
    first_name: "Juan",
    last_name: "Pérez",
    business_name: null,
    person_type: "persona_fisica",
    document_type: "DNI",
    document_number: "30123456",
    phone: null,
    email: null,
    address: null,
    is_special: false,
    commission_rate: 0,
    commission_contact_name: null,
    current_account_balance_ars: 0,
    current_account_balance_usd: 0,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function createMockTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: crypto.randomUUID(),
    ticket_number: "B-001",
    ticket_type: "egreso",
    client_id: null,
    currency: "ARS",
    subtotal: 1000,
    discount_percentage: 0,
    discount_amount: 0,
    total_amount: 1000,
    commission_amount: 0,
    status: "pagada",
    payment_date: null,
    notes: null,
    created_by: null,
    created_at: "2026-04-03T10:00:00.000Z",
    updated_at: "2026-04-03T10:00:00.000Z",
    ...overrides,
  };
}

function createMockTicketItem(
  overrides: Partial<TicketItem> = {}
): TicketItem {
  return {
    id: crypto.randomUUID(),
    ticket_id: "",
    material_id: "",
    quantity: 1,
    unit_price: 10,
    discount_percentage: 0,
    line_total: 10,
    created_at: "2026-04-03T10:00:00.000Z",
    ...overrides,
  };
}

describe("calculateCashBalance", () => {
  it("Balance ARS correcto", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        currency: "ARS",
        movement_type: "ingreso",
        amount: 5000,
      }),
      createMockMovement({
        currency: "ARS",
        movement_type: "egreso",
        amount: 2000,
      }),
      createMockMovement({
        currency: "USD",
        movement_type: "ingreso",
        amount: 999,
      }),
      createMockMovement({
        currency: "ARS",
        movement_type: "ingreso",
        amount: 500,
      }),
    ];
    expect(calculateCashBalance(movements, "ARS")).toBe(3500);
  });

  it("Balance USD correcto", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        currency: "ARS",
        movement_type: "ingreso",
        amount: 10000,
      }),
      createMockMovement({
        currency: "USD",
        movement_type: "ingreso",
        amount: 200,
      }),
      createMockMovement({
        currency: "USD",
        movement_type: "egreso",
        amount: 50,
      }),
    ];
    expect(calculateCashBalance(movements, "USD")).toBe(150);
  });
});

describe("countLowStockMaterials", () => {
  it("Cuenta materiales con stock bajo", () => {
    const materials: Material[] = [
      createMockMaterial({
        is_active: true,
        current_stock: 2,
        min_stock: 10,
      }),
      createMockMaterial({
        is_active: true,
        current_stock: 50,
        min_stock: 10,
      }),
      createMockMaterial({
        is_active: true,
        current_stock: 0,
        min_stock: 5,
      }),
    ];
    expect(countLowStockMaterials(materials)).toBe(2);
  });

  it("Ignora materiales inactivos", () => {
    const materials: Material[] = [
      createMockMaterial({
        is_active: false,
        current_stock: 0,
        min_stock: 100,
      }),
      createMockMaterial({
        is_active: true,
        current_stock: 100,
        min_stock: 10,
      }),
    ];
    expect(countLowStockMaterials(materials)).toBe(0);
  });
});

describe("getLowStockMaterials", () => {
  it("Low stock ordenados por criticidad", () => {
    const mCrit = createMockMaterial({
      name: "Critico",
      current_stock: 5,
      min_stock: 100,
    });
    const mMed = createMockMaterial({
      name: "Medio",
      current_stock: 20,
      min_stock: 100,
    });
    const mHigh = createMockMaterial({
      name: "MenosCritico",
      current_stock: 50,
      min_stock: 100,
    });
    const result = getLowStockMaterials([mMed, mHigh, mCrit], 5);
    expect(result.map((r) => r.name)).toEqual([
      "Critico",
      "Medio",
      "MenosCritico",
    ]);
  });

  it("Low stock respeta limit", () => {
    const materials: Material[] = [
      createMockMaterial({
        name: "A",
        current_stock: 1,
        min_stock: 10,
      }),
      createMockMaterial({
        name: "B",
        current_stock: 2,
        min_stock: 10,
      }),
      createMockMaterial({
        name: "C",
        current_stock: 3,
        min_stock: 10,
      }),
    ];
    expect(getLowStockMaterials(materials, 2)).toHaveLength(2);
  });
});

describe("countActiveClients", () => {
  it("Cuenta clientes activos", () => {
    const clients: Client[] = [
      createMockClient({ is_active: true }),
      createMockClient({ is_active: true }),
      createMockClient({ is_active: false }),
    ];
    expect(countActiveClients(clients)).toBe(2);
  });
});

describe("calculatePercentageChange", () => {
  it("Porcentaje cambio positivo", () => {
    expect(calculatePercentageChange(150, 100)).toBe(50);
  });

  it("Porcentaje cambio negativo", () => {
    expect(calculatePercentageChange(50, 100)).toBe(-50);
  });

  it("Porcentaje cambio desde 0", () => {
    expect(calculatePercentageChange(100, 0)).toBe(100);
  });

  it("Porcentaje cambio 0 a 0", () => {
    expect(calculatePercentageChange(0, 0)).toBe(0);
  });
});

describe("formatPercentageChange", () => {
  it("Formatea porcentaje positivo", () => {
    expect(formatPercentageChange(50)).toBe("+50.0%");
  });

  it("Formatea porcentaje negativo", () => {
    expect(formatPercentageChange(-25.5)).toBe("-25.5%");
  });
});

describe("getTrendIcon", () => {
  it("Trend icon up/down", () => {
    expect(getTrendIcon(0)).toBe("up");
    expect(getTrendIcon(10)).toBe("up");
    expect(getTrendIcon(-0.1)).toBe("down");
  });
});

describe("dashboard con fecha fija", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-03T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("Dashboard stats integrado", () => {
    const cashMovements: CashMovement[] = [
      createMockMovement({
        currency: "ARS",
        movement_type: "ingreso",
        amount: 1000,
      }),
      createMockMovement({
        currency: "ARS",
        movement_type: "egreso",
        amount: 400,
      }),
      createMockMovement({
        currency: "USD",
        movement_type: "ingreso",
        amount: 100,
      }),
      createMockMovement({
        currency: "USD",
        movement_type: "egreso",
        amount: 30,
      }),
    ];
    const materials: Material[] = [
      createMockMaterial({
        name: "Ok1",
        current_stock: 50,
        min_stock: 10,
        is_active: true,
      }),
      createMockMaterial({
        name: "Ok2",
        current_stock: 20,
        min_stock: 5,
        is_active: true,
      }),
      createMockMaterial({
        name: "LowA",
        current_stock: 1,
        min_stock: 10,
        is_active: true,
      }),
      createMockMaterial({
        name: "LowB",
        current_stock: 2,
        min_stock: 10,
        is_active: true,
      }),
      createMockMaterial({
        name: "InactiveLow",
        current_stock: 0,
        min_stock: 10,
        is_active: false,
      }),
    ];
    const clients: Client[] = [
      createMockClient({ is_active: true }),
      createMockClient({ is_active: true }),
      createMockClient({ is_active: true }),
      createMockClient({ is_active: false }),
    ];
    const clientId = clients[0].id;
    const matLowA = materials[2];
    const matLowB = materials[3];
    const tid1 = "11111111-1111-1111-1111-111111111111";
    const tid2 = "22222222-2222-2222-2222-222222222222";
    const tid3 = "33333333-3333-3333-3333-333333333333";
    const tid4 = "44444444-4444-4444-4444-444444444444";
    const tickets: Ticket[] = [
      createMockTicket({
        id: tid1,
        ticket_type: "egreso",
        currency: "ARS",
        total_amount: 500,
        status: "pagada",
        client_id: clientId,
        created_at: "2026-04-03T08:00:00.000Z",
      }),
      createMockTicket({
        id: tid2,
        ticket_type: "egreso",
        currency: "USD",
        total_amount: 100,
        status: "pagada",
        client_id: null,
        created_at: "2026-04-03T09:00:00.000Z",
      }),
      createMockTicket({
        id: tid3,
        ticket_type: "ingreso",
        currency: "ARS",
        total_amount: 200,
        status: "pagada",
        client_id: null,
        created_at: "2026-04-03T09:30:00.000Z",
      }),
      createMockTicket({
        id: tid4,
        ticket_type: "egreso",
        currency: "ARS",
        total_amount: 1,
        status: "cancelada",
        client_id: null,
        created_at: "2026-04-03T10:00:00.000Z",
      }),
    ];
    const ticketItems: TicketItem[] = [
      createMockTicketItem({
        ticket_id: tid1,
        material_id: matLowA.id,
      }),
    ];
    const stats = calculateDashboardStats({
      cashMovements,
      materials,
      clients,
      tickets,
      ticketItems,
    });
    expect(stats.cajaPesos).toBe(600);
    expect(stats.cajaDolares).toBe(70);
    expect(stats.materialesStock).toBe(4);
    expect(stats.materialesStockBajo).toBe(2);
    expect(stats.clientesActivos).toBe(3);
    expect(stats.boletasHoy).toBe(3);
    expect(stats.ventasHoyARS).toBe(500);
    expect(stats.ventasHoyUSD).toBe(100);
    expect(stats.comprasHoyARS).toBe(200);
    expect(stats.comprasHoyUSD).toBe(0);
    expect(stats.lowStockMaterials).toHaveLength(2);
    expect(stats.lowStockMaterials.map((m) => m.name)).toEqual(["LowA", "LowB"]);
    expect(stats.recentTransactions).toHaveLength(3);
    expect(stats.recentTransactions[0].id).toBe(tid3);
    expect(stats.recentTransactions[1].id).toBe(tid2);
    expect(stats.recentTransactions[2].id).toBe(tid1);
  });

  it("Transacciones recientes ordenadas", () => {
    const c1 = createMockClient();
    const m1 = createMockMaterial({ name: "Solo" });
    const tOld = createMockTicket({
      id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
      created_at: "2026-04-03T08:00:00.000Z",
      client_id: c1.id,
    });
    const tNew = createMockTicket({
      id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
      created_at: "2026-04-03T11:00:00.000Z",
      client_id: c1.id,
    });
    const items: TicketItem[] = [
      createMockTicketItem({
        ticket_id: tOld.id,
        material_id: m1.id,
      }),
      createMockTicketItem({
        ticket_id: tNew.id,
        material_id: m1.id,
      }),
    ];
    const result = getRecentTransactions(
      [tOld, tNew],
      items,
      [c1],
      [m1],
      2
    );
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(tNew.id);
    expect(result[1].id).toBe(tOld.id);
  });

  it('Transacciones con multi-item muestran "N materiales"', () => {
    const tid = "cccccccc-cccc-cccc-cccc-cccccccccccc";
    const ma = createMockMaterial({ name: "A" });
    const mb = createMockMaterial({ name: "B" });
    const mc = createMockMaterial({ name: "C" });
    const ticket = createMockTicket({ id: tid });
    const items: TicketItem[] = [
      createMockTicketItem({ ticket_id: tid, material_id: ma.id }),
      createMockTicketItem({ ticket_id: tid, material_id: mb.id }),
      createMockTicketItem({ ticket_id: tid, material_id: mc.id }),
    ];
    const row = getRecentTransactions(
      [ticket],
      items,
      [],
      [ma, mb, mc],
      5
    )[0];
    expect(row.material).toBe("3 materiales");
  });

  it("countTodayTickets excluye canceladas", () => {
    const tickets: Ticket[] = [
      createMockTicket({
        status: "pagada",
        created_at: "2026-04-03T10:00:00.000Z",
      }),
      createMockTicket({
        status: "cancelada",
        created_at: "2026-04-03T11:00:00.000Z",
      }),
      createMockTicket({
        status: "pendiente",
        created_at: "2026-04-02T10:00:00.000Z",
      }),
    ];
    expect(countTodayTickets(tickets)).toBe(1);
  });
});
