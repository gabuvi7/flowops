import { describe, it, expect } from "vitest";
import {
  calculateLineTotal,
  calculateDiscountAmount,
  calculateMultiLineTotal,
  calculateTotalDiscount,
  calculateCommission,
  formatCurrency,
  calculateWeightedAverage,
  roundToTwoDecimals,
} from "@/lib/services/pricing.service";

describe("calculateLineTotal", () => {
  it("Calcula total simple sin descuento", () => {
    expect(calculateLineTotal(10, 100)).toBe(1000);
  });

  it("Calcula total con descuento 10%", () => {
    expect(calculateLineTotal(10, 100, 10)).toBe(900);
  });

  it("Descuento 100% retorna 0", () => {
    expect(calculateLineTotal(10, 100, 100)).toBe(0);
  });

  it("Descuento 0% retorna subtotal", () => {
    expect(calculateLineTotal(10, 100, 0)).toBe(1000);
  });

  it("Lanza error con cantidad negativa", () => {
    expect(() => calculateLineTotal(-1, 100)).toThrow(
      "Los valores no pueden ser negativos"
    );
  });

  it("Lanza error con precio negativo", () => {
    expect(() => calculateLineTotal(10, -50)).toThrow(
      "Los valores no pueden ser negativos"
    );
  });

  it("Lanza error con descuento > 100", () => {
    expect(() => calculateLineTotal(10, 100, 101)).toThrow(
      "El descuento no puede ser mayor a 100%"
    );
  });
});

describe("calculateDiscountAmount", () => {
  it("Calcula monto de descuento", () => {
    expect(calculateDiscountAmount(10, 100, 10)).toBe(100);
  });
});

describe("calculateMultiLineTotal", () => {
  it("Calcula total multi-linea", () => {
    const items = [
      { quantity: 10, unitPrice: 100, discountPercentage: 0 },
      { quantity: 5, unitPrice: 200, discountPercentage: 10 },
      { quantity: 4, unitPrice: 25, discountPercentage: 50 },
    ];
    expect(calculateMultiLineTotal(items)).toBe(1950);
  });

  it("Multi-linea con array vacio", () => {
    expect(calculateMultiLineTotal([])).toBe(0);
  });

  it("Multi-linea sin descuento usa default 0", () => {
    const items = [
      { quantity: 2, unitPrice: 100 },
      { quantity: 1, unitPrice: 50 },
    ];
    expect(calculateMultiLineTotal(items)).toBe(250);
  });
});

describe("calculateTotalDiscount", () => {
  it("Calcula total descuentos multi-item", () => {
    const items = [
      { quantity: 10, unitPrice: 100, discountPercentage: 10 },
      { quantity: 5, unitPrice: 200, discountPercentage: 20 },
    ];
    expect(calculateTotalDiscount(items)).toBe(300);
  });
});

describe("calculateCommission", () => {
  it("Calcula comision 5% sobre 10000", () => {
    expect(calculateCommission(10000, 5)).toBe(500);
  });

  it("Comision 0% retorna 0", () => {
    expect(calculateCommission(10000, 0)).toBe(0);
  });

  it("Lanza error con monto negativo", () => {
    expect(() => calculateCommission(-100, 10)).toThrow(
      "Los valores no pueden ser negativos"
    );
  });

  it("Lanza error con comision > 100%", () => {
    expect(() => calculateCommission(100, 101)).toThrow(
      "La comisión no puede ser mayor a 100%"
    );
  });
});

describe("formatCurrency", () => {
  it("Formatea ARS correctamente", () => {
    expect(formatCurrency(1234.56, "ARS")).toBe("$1.234,56");
  });

  it("Formatea USD correctamente", () => {
    expect(formatCurrency(1234.56, "USD")).toBe("U$S1.234,56");
  });

  it("Formatea numeros negativos", () => {
    expect(formatCurrency(-1234.56, "ARS")).toBe("$-1.234,56");
    expect(formatCurrency(-1234.56, "USD")).toBe("U$S-1.234,56");
  });
});

describe("calculateWeightedAverage", () => {
  it("Promedio ponderado simple", () => {
    const prices = [
      { price: 100, quantity: 10 },
      { price: 120, quantity: 5 },
    ];
    expect(calculateWeightedAverage(prices)).toBeCloseTo(106.67, 2);
  });

  it("Promedio ponderado con array vacio", () => {
    expect(calculateWeightedAverage([])).toBe(0);
  });

  it("Promedio ponderado con cantidad total 0", () => {
    expect(
      calculateWeightedAverage([
        { price: 100, quantity: 0 },
        { price: 200, quantity: 0 },
      ])
    ).toBe(0);
  });
});

describe("roundToTwoDecimals", () => {
  it("Redondeo a 2 decimales", () => {
    expect(roundToTwoDecimals(1.555)).toBe(1.56);
    expect(roundToTwoDecimals(1.554)).toBe(1.55);
  });
});
