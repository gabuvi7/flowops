import { describe, it, expect } from 'vitest';
import {
  createCashMovementSchema,
  getMovementsByPeriodSchema,
  getCashStatsSchema,
} from "@/lib/validations/cash-movement.schema";

const baseMovement = {
  movement_type: "ingreso" as const,
  category: "Venta de material" as const,
  currency: "ARS" as const,
  amount: 100.5,
  description: "Venta de hierro",
};

describe("createCashMovementSchema", () => {
  it("movimiento válido pasa", () => {
    expect(createCashMovementSchema.parse(baseMovement)).toEqual(
      expect.objectContaining(baseMovement)
    );
  });

  it("monto 0 falla", () => {
    const r = createCashMovementSchema.safeParse({
      ...baseMovement,
      amount: 0,
    });
    expect(r.success).toBe(false);
  });

  it("monto negativo falla", () => {
    const r = createCashMovementSchema.safeParse({
      ...baseMovement,
      amount: -10,
    });
    expect(r.success).toBe(false);
  });

  it("monto con 3 decimales falla", () => {
    const r = createCashMovementSchema.safeParse({
      ...baseMovement,
      amount: 100.123,
    });
    expect(r.success).toBe(false);
  });

  it("monto con 2 decimales pasa", () => {
    expect(
      createCashMovementSchema.parse({ ...baseMovement, amount: 100.5 })
    ).toEqual(expect.objectContaining({ amount: 100.5 }));
  });

  it("descripción con menos de 5 caracteres falla", () => {
    const r = createCashMovementSchema.safeParse({
      ...baseMovement,
      description: "abc",
    });
    expect(r.success).toBe(false);
  });

  it("descripción con más de 500 caracteres falla", () => {
    const r = createCashMovementSchema.safeParse({
      ...baseMovement,
      description: "a".repeat(501),
    });
    expect(r.success).toBe(false);
  });

  it("tipo inválido falla", () => {
    const r = createCashMovementSchema.safeParse({
      ...baseMovement,
      movement_type: "otro",
    });
    expect(r.success).toBe(false);
  });

  it("categoría personalizada con string de al menos 2 caracteres pasa", () => {
    expect(
      createCashMovementSchema.parse({
        ...baseMovement,
        category: "Mi categoría",
      })
    ).toEqual(
      expect.objectContaining({ category: "Mi categoría" })
    );
  });
});

describe("getMovementsByPeriodSchema", () => {
  it("período con fecha de inicio posterior a la de fin falla", () => {
    const r = getMovementsByPeriodSchema.safeParse({
      startDate: "2026-12-31",
      endDate: "2026-01-01",
    });
    expect(r.success).toBe(false);
  });

  it("período con formato YYYY-MM-DD pasa", () => {
    expect(
      getMovementsByPeriodSchema.parse({
        startDate: "2026-01-01",
        endDate: "2026-01-31",
      })
    ).toEqual({
      startDate: "2026-01-01",
      endDate: "2026-01-31",
    });
  });
});

describe("getCashStatsSchema", () => {
  it("estadísticas con fechas opcionales pasa", () => {
    expect(getCashStatsSchema.parse({})).toEqual({});
  });
});
