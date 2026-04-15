import { describe, it, expect } from 'vitest';
import {
  createClientPaymentSchema,
  filterClientMovementsSchema,
  clientAccountMovementSchema,
} from "@/lib/validations/client-account.schema";

const validPayment = {
  client_id: "550e8400-e29b-41d4-a716-446655440000",
  currency: "ARS" as const,
  amount: 500,
  description: "Pago parcial factura",
};

describe("createClientPaymentSchema", () => {
  it("pago válido pasa", () => {
    expect(createClientPaymentSchema.parse(validPayment)).toEqual(validPayment);
  });

  it("pago sin client_id falla", () => {
    const { client_id: _, ...rest } = validPayment;
    const r = createClientPaymentSchema.safeParse(rest);
    expect(r.success).toBe(false);
  });

  it("monto 0 falla", () => {
    const r = createClientPaymentSchema.safeParse({
      ...validPayment,
      amount: 0,
    });
    expect(r.success).toBe(false);
  });

  it("descripción con menos de 5 caracteres falla", () => {
    const r = createClientPaymentSchema.safeParse({
      ...validPayment,
      description: "pago",
    });
    expect(r.success).toBe(false);
  });

  it("moneda inválida falla", () => {
    const r = createClientPaymentSchema.safeParse({
      ...validPayment,
      currency: "EUR",
    });
    expect(r.success).toBe(false);
  });
});

describe("filterClientMovementsSchema", () => {
  it("filtro con todos los campos pasa", () => {
    const input = {
      client_id: "550e8400-e29b-41d4-a716-446655440000",
      currency: "ARS" as const,
      movement_type: "debito" as const,
      date_from: "2026-01-01T00:00:00.000Z",
      date_to: "2026-12-31T23:59:59.999Z",
      limit: 50,
      offset: 10,
    };
    expect(filterClientMovementsSchema.parse(input)).toEqual(
      expect.objectContaining(input)
    );
  });

  it("filtro sin client_id falla", () => {
    const r = filterClientMovementsSchema.safeParse({
      currency: "ARS",
    });
    expect(r.success).toBe(false);
  });
});

describe("clientAccountMovementSchema", () => {
  it("valida estructura de movimiento", () => {
    const movement = {
      id: "550e8400-e29b-41d4-a716-446655440001",
      client_id: "550e8400-e29b-41d4-a716-446655440000",
      movement_type: "credito" as const,
      currency: "ARS" as const,
      amount: 500,
      balance_after: 1500,
      ticket_id: null,
      description: "Pago",
      notes: null,
      created_by: null,
      created_at: "2026-04-03T12:00:00.000Z",
    };
    expect(clientAccountMovementSchema.parse(movement)).toEqual(movement);
  });
});
