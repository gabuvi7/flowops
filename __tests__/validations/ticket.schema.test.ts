import { describe, it, expect } from "vitest";
import {
  ticketItemSchema,
  createTicketSchema,
  createTicketWithItemsSchema,
  updateTicketStatusSchema,
  cancelTicketSchema,
  updateTicketWithItemsSchema,
  validateTicket,
  safeValidateTicket,
} from "@/lib/validations/ticket.schema";

const UUID = "550e8400-e29b-41d4-a716-446655440000";
const UUID_MAT = "550e8400-e29b-41d4-a716-446655440001";

describe("ticketItemSchema", () => {
  it("acepta un ítem válido con line_total coherente", () => {
    const data = {
      material_id: UUID_MAT,
      quantity: 2,
      unit_price: 50,
      discount_percentage: 0,
      line_total: 100,
    };
    expect(() => ticketItemSchema.parse(data)).not.toThrow();
    expect(ticketItemSchema.parse(data)).toMatchObject(data);
  });

  it("rechaza ítem con line_total incorrecto respecto a cantidad × precio y descuento", () => {
    const result = ticketItemSchema.safeParse({
      material_id: UUID_MAT,
      quantity: 10,
      unit_price: 100,
      discount_percentage: 0,
      line_total: 500,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza ítem con cantidad cero", () => {
    const result = ticketItemSchema.safeParse({
      material_id: UUID_MAT,
      quantity: 0,
      unit_price: 10,
      discount_percentage: 0,
      line_total: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza ítem con precio unitario negativo", () => {
    const result = ticketItemSchema.safeParse({
      material_id: UUID_MAT,
      quantity: 1,
      unit_price: -1,
      discount_percentage: 0,
      line_total: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza ítem con descuento mayor a 100", () => {
    const result = ticketItemSchema.safeParse({
      material_id: UUID_MAT,
      quantity: 1,
      unit_price: 10,
      discount_percentage: 101,
      line_total: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza ítem con material_id que no es UUID", () => {
    const result = ticketItemSchema.safeParse({
      material_id: "no-es-uuid",
      quantity: 1,
      unit_price: 10,
      discount_percentage: 0,
      line_total: 10,
    });
    expect(result.success).toBe(false);
  });

  it("acepta line_total con diferencia menor a 0.01 respecto al cálculo exacto", () => {
    const data = {
      material_id: UUID_MAT,
      quantity: 10,
      unit_price: 100,
      discount_percentage: 0,
      line_total: 1000.005,
    };
    expect(ticketItemSchema.safeParse(data).success).toBe(true);
  });
});

describe("createTicketSchema", () => {
  it("acepta una boleta con todos los campos correctos", () => {
    const data = {
      ticket_type: "ingreso" as const,
      currency: "ARS" as const,
      total_amount: 150,
      client_id: UUID,
    };
    expect(createTicketSchema.parse(data).total_amount).toBe(150);
  });

  it("rechaza boleta con tipo de boleta inválido", () => {
    const result = createTicketSchema.safeParse({
      ticket_type: "otro",
      currency: "ARS",
      total_amount: 1,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza boleta con moneda inválida", () => {
    const result = createTicketSchema.safeParse({
      ticket_type: "ingreso",
      currency: "EUR",
      total_amount: 1,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza boleta con total negativo", () => {
    const result = createTicketSchema.safeParse({
      ticket_type: "ingreso",
      currency: "ARS",
      total_amount: -10,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza boleta con notas de más de 500 caracteres", () => {
    const result = createTicketSchema.safeParse({
      ticket_type: "ingreso",
      currency: "ARS",
      total_amount: 1,
      notes: "a".repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

describe("createTicketWithItemsSchema", () => {
  it("acepta boleta con ticketData e ítems coherentes", () => {
    const payload = {
      ticketData: {
        ticket_type: "ingreso" as const,
        currency: "ARS" as const,
        subtotal: 1000,
        discount_amount: 0,
        total_amount: 1000,
      },
      items: [
        {
          material_id: UUID_MAT,
          quantity: 10,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 1000,
        },
      ],
    };
    expect(createTicketWithItemsSchema.parse(payload)).toMatchObject(payload);
  });

  it("rechaza cuando el subtotal no coincide con la suma de los ítems", () => {
    const result = createTicketWithItemsSchema.safeParse({
      ticketData: {
        ticket_type: "ingreso",
        currency: "ARS",
        subtotal: 999,
        discount_amount: 0,
        total_amount: 999,
      },
      items: [
        {
          material_id: UUID_MAT,
          quantity: 10,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 1000,
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza cuando el total no coincide con subtotal menos descuento", () => {
    const result = createTicketWithItemsSchema.safeParse({
      ticketData: {
        ticket_type: "ingreso",
        currency: "ARS",
        subtotal: 1000,
        discount_amount: 0,
        total_amount: 999,
      },
      items: [
        {
          material_id: UUID_MAT,
          quantity: 10,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 1000,
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza cuando no hay ítems", () => {
    const result = createTicketWithItemsSchema.safeParse({
      ticketData: {
        ticket_type: "ingreso",
        currency: "ARS",
        subtotal: 100,
        discount_amount: 0,
        total_amount: 100,
      },
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it("rechaza cuando hay más de 50 ítems", () => {
    const items = Array.from({ length: 51 }, () => ({
      material_id: UUID_MAT,
      quantity: 1,
      unit_price: 1,
      discount_percentage: 0,
      line_total: 1,
    }));
    const result = createTicketWithItemsSchema.safeParse({
      ticketData: {
        ticket_type: "ingreso",
        currency: "ARS",
        subtotal: 51,
        discount_amount: 0,
        total_amount: 51,
      },
      items,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateTicketStatusSchema", () => {
  it("rechaza cambio a pagada sin fecha de pago", () => {
    const result = updateTicketStatusSchema.safeParse({
      id: UUID,
      status: "pagada",
    });
    expect(result.success).toBe(false);
  });

  it("acepta cambio a pagada con fecha de pago válida", () => {
    const data = {
      id: UUID,
      status: "pagada" as const,
      payment_date: "2024-01-15T12:00:00.000Z",
    };
    expect(updateTicketStatusSchema.parse(data)).toMatchObject(data);
  });

  it("acepta cambio a cancelada sin fecha de pago", () => {
    const data = {
      id: UUID,
      status: "cancelada" as const,
    };
    expect(updateTicketStatusSchema.parse(data)).toMatchObject(data);
  });
});

describe("cancelTicketSchema", () => {
  it("rechaza cancelación con motivo de menos de 10 caracteres", () => {
    const result = cancelTicketSchema.safeParse({
      id: UUID,
      cancelled_reason: "123456789",
      cancelled_by: UUID_MAT,
    });
    expect(result.success).toBe(false);
  });

  it("rechaza cancelación con motivo de más de 500 caracteres", () => {
    const result = cancelTicketSchema.safeParse({
      id: UUID,
      cancelled_reason: "a".repeat(501),
      cancelled_by: UUID_MAT,
    });
    expect(result.success).toBe(false);
  });

  it("acepta cancelación válida con motivo y usuario correctos", () => {
    const data = {
      id: UUID,
      cancelled_reason: "1234567890",
      cancelled_by: UUID_MAT,
    };
    expect(cancelTicketSchema.parse(data)).toMatchObject(data);
  });
});

describe("updateTicketWithItemsSchema", () => {
  it("acepta actualización con ticketId UUID y datos e ítems coherentes", () => {
    const payload = {
      ticketId: UUID,
      ticketData: {
        ticket_type: "ingreso" as const,
        currency: "ARS" as const,
        subtotal: 100,
        discount_amount: 0,
        total_amount: 100,
      },
      items: [
        {
          material_id: UUID_MAT,
          quantity: 1,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 100,
        },
      ],
    };
    expect(updateTicketWithItemsSchema.parse(payload)).toMatchObject(payload);
  });

  it("rechaza actualización sin ticketId válido", () => {
    const result = updateTicketWithItemsSchema.safeParse({
      ticketData: {
        ticket_type: "ingreso",
        currency: "ARS",
        subtotal: 100,
        discount_amount: 0,
        total_amount: 100,
      },
      items: [
        {
          material_id: UUID_MAT,
          quantity: 1,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 100,
        },
      ],
    });
    expect(result.success).toBe(false);
  });
});

describe("validateTicket", () => {
  it("lanza error con datos inválidos", () => {
    expect(() => validateTicket({})).toThrow();
  });
});

describe("safeValidateTicket", () => {
  it("devuelve error cuando los datos son inválidos", () => {
    const result = safeValidateTicket({});
    expect(result.success).toBe(false);
  });

  it("devuelve éxito y data cuando los datos son válidos", () => {
    const payload = {
      ticketData: {
        ticket_type: "ingreso" as const,
        currency: "ARS" as const,
        subtotal: 1000,
        discount_amount: 0,
        total_amount: 1000,
      },
      items: [
        {
          material_id: UUID_MAT,
          quantity: 10,
          unit_price: 100,
          discount_percentage: 0,
          line_total: 1000,
        },
      ],
    };
    const result = safeValidateTicket(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.ticketData.total_amount).toBe(1000);
      expect(result.data.items).toHaveLength(1);
      expect(result.data.items[0].line_total).toBe(1000);
    }
  });
});
