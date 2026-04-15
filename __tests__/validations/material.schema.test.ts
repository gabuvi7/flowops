import { describe, it, expect } from "vitest";
import {
  createMaterialSchema,
  updateMaterialSchema,
  updateStockSchema,
} from "@/lib/validations/material.schema";

const baseValidMaterial = {
  name: "Hierro",
  category: "Metales",
  unit: "kg" as const,
  current_stock: 100,
  min_stock: 10,
  avg_purchase_price_ars: 100,
  current_sale_price_ars: 150,
};

describe("createMaterialSchema", () => {
  it("material válido pasa", () => {
    createMaterialSchema.parse(baseValidMaterial);
  });

  it("precios de compra y venta en cero pasan", () => {
    const result = createMaterialSchema.safeParse({
      ...baseValidMaterial,
      avg_purchase_price_ars: 0,
      avg_purchase_price_usd: 0,
      current_sale_price_ars: 0,
      current_sale_price_usd: 0,
    });
    expect(result.success).toBe(true);
  });

  it("solo precio ARS de compra pasa", () => {
    createMaterialSchema.parse({
      ...baseValidMaterial,
      avg_purchase_price_usd: 0,
    });
  });

  it("solo precio USD de compra pasa", () => {
    createMaterialSchema.parse({
      name: "Hierro",
      category: "Metales",
      unit: "kg",
      current_stock: 0,
      min_stock: 0,
      avg_purchase_price_ars: 0,
      avg_purchase_price_usd: 50,
      current_sale_price_ars: 0,
      current_sale_price_usd: 75,
    });
  });

  it("nombre con menos de 2 caracteres falla", () => {
    const result = createMaterialSchema.safeParse({
      ...baseValidMaterial,
      name: "H",
    });
    expect(result.success).toBe(false);
  });

  it("nombre con más de 100 caracteres falla", () => {
    const result = createMaterialSchema.safeParse({
      ...baseValidMaterial,
      name: "x".repeat(101),
    });
    expect(result.success).toBe(false);
  });

  it("unidad inválida falla", () => {
    const result = createMaterialSchema.safeParse({
      ...baseValidMaterial,
      unit: "litro" as "kg",
    });
    expect(result.success).toBe(false);
  });

  it("stock negativo falla", () => {
    const result = createMaterialSchema.safeParse({
      ...baseValidMaterial,
      current_stock: -1,
    });
    expect(result.success).toBe(false);
  });

  it("sin stock actual falla", () => {
    const { current_stock: _c, ...rest } = baseValidMaterial;
    const result = createMaterialSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("sin stock mínimo falla", () => {
    const { min_stock: _m, ...rest } = baseValidMaterial;
    const result = createMaterialSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it("margen mayor a 1000 falla", () => {
    const result = createMaterialSchema.safeParse({
      ...baseValidMaterial,
      margin_percentage: 1001,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateMaterialSchema", () => {
  it("actualización parcial pasa", () => {
    updateMaterialSchema.parse({ name: "Acero" });
  });
});

describe("updateStockSchema", () => {
  it("actualizar stock con UUID inválido falla", () => {
    const result = updateStockSchema.safeParse({
      id: "no-es-uuid",
      newStock: 10,
    });
    expect(result.success).toBe(false);
  });
});
