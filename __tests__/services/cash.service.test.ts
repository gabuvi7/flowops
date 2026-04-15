import { describe, it, expect } from "vitest";
import type { Database } from "@/types/database";
import {
  calculateBalanceChange,
  updateBalance,
  calculateCurrencyBalance,
  filterCashMovements,
  calculatePeriodStats,
  calculateCategoryStats,
  getMovementsByDate,
  isValidCategory,
  hasSufficientFunds,
} from "@/lib/services/cash.service";

type CashMovement = Database["public"]["Tables"]["cash_movements"]["Row"];

function createMockMovement(
  overrides: Partial<CashMovement & { updated_at: string }> = {}
): CashMovement & { updated_at: string } {
  return {
    id: crypto.randomUUID(),
    movement_type: "ingreso",
    category: "Venta Material",
    currency: "ARS",
    amount: 1000,
    description: "Test movement",
    ticket_id: null,
    created_by: null,
    created_at: "2026-04-03T12:00:00Z",
    updated_at: "2026-04-03T12:00:00Z",
    ...overrides,
  };
}

describe("calculateBalanceChange", () => {
  it("Ingreso retorna positivo", () => {
    expect(calculateBalanceChange("ingreso", 1000)).toBe(1000);
  });

  it("Egreso retorna negativo", () => {
    expect(calculateBalanceChange("egreso", 1000)).toBe(-1000);
  });

  it("Transferencia retorna 0", () => {
    expect(calculateBalanceChange("transferencia", 1000)).toBe(0);
  });

  it("Monto negativo lanza error", () => {
    expect(() => calculateBalanceChange("ingreso", -1)).toThrow(
      "El monto no puede ser negativo"
    );
  });

  it("Tipo invalido lanza error", () => {
    expect(() =>
      calculateBalanceChange("otro" as "ingreso", 100)
    ).toThrow(/Tipo de movimiento inválido/);
  });
});

describe("updateBalance", () => {
  it("Actualiza balance con ingreso", () => {
    expect(updateBalance(5000, "ingreso", 1000)).toBe(6000);
  });

  it("Actualiza balance con egreso", () => {
    expect(updateBalance(5000, "egreso", 1000)).toBe(4000);
  });
});

describe("calculateCurrencyBalance", () => {
  it("Calcula balance ARS correctamente", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        movement_type: "ingreso",
        currency: "ARS",
        amount: 5000,
        created_at: "2026-04-01T10:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        currency: "ARS",
        amount: 2000,
        created_at: "2026-04-02T10:00:00Z",
      }),
      createMockMovement({
        movement_type: "transferencia" as CashMovement["movement_type"],
        currency: "ARS",
        amount: 1000,
        created_at: "2026-04-02T11:00:00Z",
      }),
      createMockMovement({
        movement_type: "ingreso",
        currency: "ARS",
        amount: 500,
        category: "Comisiones",
        created_at: "2026-04-03T10:00:00Z",
      }),
    ];
    expect(calculateCurrencyBalance(movements, "ARS")).toBe(3500);
  });

  it("Ignora movimientos de otra moneda", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        movement_type: "ingreso",
        currency: "ARS",
        amount: 1000,
        created_at: "2026-04-01T10:00:00Z",
      }),
      createMockMovement({
        movement_type: "ingreso",
        currency: "USD",
        amount: 5000,
        created_at: "2026-04-01T11:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        currency: "USD",
        amount: 2000,
        created_at: "2026-04-02T10:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        currency: "ARS",
        amount: 300,
        created_at: "2026-04-02T11:00:00Z",
      }),
    ];
    expect(calculateCurrencyBalance(movements, "ARS")).toBe(700);
  });

  it("Balance con array vacio", () => {
    expect(calculateCurrencyBalance([], "ARS")).toBe(0);
  });
});

describe("filterCashMovements", () => {
  it("Filtra por tipo de movimiento", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        movement_type: "ingreso",
        amount: 100,
        created_at: "2026-04-01T09:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        amount: 200,
        created_at: "2026-04-02T09:00:00Z",
      }),
      createMockMovement({
        movement_type: "ingreso",
        amount: 300,
        currency: "USD",
        created_at: "2026-04-03T09:00:00Z",
      }),
      createMockMovement({
        movement_type: "transferencia" as CashMovement["movement_type"],
        amount: 400,
        category: "Servicios",
        created_at: "2026-04-04T09:00:00Z",
      }),
    ];
    const result = filterCashMovements(movements, { type: "ingreso" });
    expect(result).toHaveLength(2);
    expect(result.every((m) => m.movement_type === "ingreso")).toBe(true);
  });

  it("Filtra por moneda", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        currency: "USD",
        movement_type: "ingreso",
        amount: 100,
        created_at: "2026-04-01T10:00:00Z",
      }),
      createMockMovement({
        currency: "ARS",
        movement_type: "egreso",
        amount: 200,
        created_at: "2026-04-02T10:00:00Z",
      }),
      createMockMovement({
        currency: "USD",
        movement_type: "egreso",
        amount: 300,
        category: "Comisiones",
        created_at: "2026-04-03T10:00:00Z",
      }),
      createMockMovement({
        currency: "ARS",
        movement_type: "ingreso",
        amount: 400,
        created_at: "2026-04-04T10:00:00Z",
      }),
    ];
    const result = filterCashMovements(movements, { currency: "USD" });
    expect(result).toHaveLength(2);
    expect(result.every((m) => m.currency === "USD")).toBe(true);
  });

  it("Filtra por categoria", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        category: "Comisiones",
        movement_type: "ingreso",
        amount: 100,
        created_at: "2026-04-01T12:00:00Z",
      }),
      createMockMovement({
        category: "Venta Material",
        movement_type: "egreso",
        amount: 200,
        created_at: "2026-04-02T12:00:00Z",
      }),
      createMockMovement({
        category: "Comisiones",
        movement_type: "egreso",
        amount: 300,
        currency: "USD",
        created_at: "2026-04-03T12:00:00Z",
      }),
      createMockMovement({
        category: "Servicios",
        movement_type: "ingreso",
        amount: 400,
        created_at: "2026-04-04T12:00:00Z",
      }),
    ];
    const result = filterCashMovements(movements, {
      category: "Comisiones",
    });
    expect(result).toHaveLength(2);
    expect(result.every((m) => m.category === "Comisiones")).toBe(true);
  });

  it("Filtra por rango de fechas", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        created_at: "2026-04-01T15:00:00Z",
        movement_type: "ingreso",
        amount: 100,
      }),
      createMockMovement({
        created_at: "2026-04-03T15:00:00Z",
        movement_type: "egreso",
        amount: 200,
      }),
      createMockMovement({
        created_at: "2026-04-05T15:00:00Z",
        movement_type: "ingreso",
        amount: 300,
        currency: "USD",
      }),
      createMockMovement({
        created_at: "2026-04-10T15:00:00Z",
        movement_type: "ingreso",
        amount: 400,
      }),
    ];
    const result = filterCashMovements(movements, {
      dateFrom: "2026-04-02T00:00:00Z",
      dateTo: "2026-04-06T23:59:59Z",
    });
    expect(result).toHaveLength(2);
    expect(result.map((m) => m.amount).sort((a, b) => a - b)).toEqual([
      200, 300,
    ]);
  });
});

describe("calculatePeriodStats", () => {
  it("Stats periodo: ingresos y egresos ARS", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        movement_type: "ingreso",
        currency: "ARS",
        amount: 8000,
        created_at: "2026-04-01T08:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        currency: "ARS",
        amount: 3000,
        category: "Gastos Operativos",
        created_at: "2026-04-02T08:00:00Z",
      }),
      createMockMovement({
        movement_type: "ingreso",
        currency: "ARS",
        amount: 2000,
        created_at: "2026-04-03T08:00:00Z",
      }),
      createMockMovement({
        movement_type: "transferencia" as CashMovement["movement_type"],
        currency: "ARS",
        amount: 500,
        created_at: "2026-04-04T08:00:00Z",
      }),
      createMockMovement({
        movement_type: "egreso",
        currency: "USD",
        amount: 9999,
        created_at: "2026-04-05T08:00:00Z",
      }),
    ];
    const stats = calculatePeriodStats(movements, "ARS");
    expect(stats.income).toBe(10000);
    expect(stats.expenses).toBe(3000);
    expect(stats.net).toBe(7000);
    expect(stats.movementCount).toBe(4);
  });

  it("Stats periodo con array vacio", () => {
    const stats = calculatePeriodStats([], "ARS");
    expect(stats.income).toBe(0);
    expect(stats.expenses).toBe(0);
    expect(stats.net).toBe(0);
    expect(stats.movementCount).toBe(0);
  });
});

describe("calculateCategoryStats", () => {
  it("Stats por categoria agrupa bien", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        category: "Venta Material",
        movement_type: "ingreso",
        currency: "ARS",
        amount: 1000,
        created_at: "2026-04-01T14:00:00Z",
      }),
      createMockMovement({
        category: "Venta Material",
        movement_type: "egreso",
        currency: "ARS",
        amount: 400,
        created_at: "2026-04-02T14:00:00Z",
      }),
      createMockMovement({
        category: "Comisiones",
        movement_type: "ingreso",
        currency: "ARS",
        amount: 250,
        created_at: "2026-04-03T14:00:00Z",
      }),
      createMockMovement({
        category: "Comisiones",
        movement_type: "transferencia" as CashMovement["movement_type"],
        currency: "ARS",
        amount: 100,
        created_at: "2026-04-04T14:00:00Z",
      }),
      createMockMovement({
        category: "Servicios",
        movement_type: "egreso",
        currency: "USD",
        amount: 700,
        created_at: "2026-04-05T14:00:00Z",
      }),
    ];
    const stats = calculateCategoryStats(movements, "ARS");
    const venta = stats.find((s) => s.category === "Venta Material");
    const comisiones = stats.find((s) => s.category === "Comisiones");
    expect(venta).toEqual({
      category: "Venta Material",
      income: 1000,
      expenses: 400,
      count: 2,
    });
    expect(comisiones).toEqual({
      category: "Comisiones",
      income: 250,
      expenses: 0,
      count: 2,
    });
    expect(stats.find((s) => s.category === "Servicios")).toBeUndefined();
  });
});

describe("getMovementsByDate", () => {
  it("Movimientos por fecha ordenados", () => {
    const movements: CashMovement[] = [
      createMockMovement({
        created_at: "2026-04-05T16:00:00Z",
        movement_type: "ingreso",
        amount: 100,
      }),
      createMockMovement({
        created_at: "2026-04-03T10:00:00Z",
        movement_type: "egreso",
        amount: 50,
      }),
      createMockMovement({
        created_at: "2026-04-03T18:00:00Z",
        movement_type: "ingreso",
        amount: 200,
        category: "Otros",
      }),
      createMockMovement({
        created_at: "2026-04-01T12:00:00Z",
        movement_type: "ingreso",
        amount: 300,
      }),
      createMockMovement({
        created_at: "2026-04-05T08:00:00Z",
        movement_type: "transferencia" as CashMovement["movement_type"],
        amount: 999,
      }),
    ];
    const byDate = getMovementsByDate(movements);
    expect(byDate.map((d) => d.date)).toEqual([
      "2026-04-01",
      "2026-04-03",
      "2026-04-05",
    ]);
    expect(byDate[0]).toMatchObject({
      date: "2026-04-01",
      income: 300,
      expenses: 0,
      net: 300,
      count: 1,
    });
    expect(byDate[1]).toMatchObject({
      date: "2026-04-03",
      income: 200,
      expenses: 50,
      net: 150,
      count: 2,
    });
    expect(byDate[2]).toMatchObject({
      date: "2026-04-05",
      income: 100,
      expenses: 0,
      net: 100,
      count: 2,
    });
  });
});

describe("isValidCategory", () => {
  it("Categoria valida", () => {
    expect(isValidCategory("Comisiones")).toBe(true);
  });

  it("Categoria invalida", () => {
    expect(isValidCategory("Inventada")).toBe(false);
  });
});

describe("hasSufficientFunds", () => {
  it("Fondos suficientes", () => {
    expect(hasSufficientFunds(5000, 3000)).toBe(true);
  });

  it("Fondos insuficientes", () => {
    expect(hasSufficientFunds(5000, 7000)).toBe(false);
  });
});
