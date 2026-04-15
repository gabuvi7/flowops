import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { Ticket } from "@/types/database";
import {
  generateTicketNumber,
  isValidTicketNumber,
  isTicketOverdue,
  getTicketAge,
  filterTickets,
  getTicketsSummary,
  calculateTicketStats,
  formatTicketType,
  formatTicketStatus,
  getStatusBadgeColor,
} from "@/lib/services/ticket.service";

function createMockTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: "00000000-0000-0000-0000-000000000001",
    ticket_number: "00004148",
    ticket_type: "ingreso",
    status: "pendiente",
    currency: "ARS",
    subtotal: 1000,
    discount_percentage: 0,
    discount_amount: 0,
    total_amount: 1000,
    client_id: "client-a",
    commission_amount: 0,
    payment_date: null,
    notes: null,
    created_by: null,
    created_at: "2026-01-01T12:00:00.000Z",
    updated_at: "2026-01-01T12:00:00.000Z",
    ...overrides,
  };
}

describe("generateTicketNumber", () => {
  it("Genera numero ingreso desde vacio", () => {
    expect(generateTicketNumber([], "ingreso")).toBe("00004148");
  });

  it("Genera numero ingreso desde existentes", () => {
    const existing = [
      { ticket_number: "00004148" },
      { ticket_number: "00004149" },
    ];
    expect(generateTicketNumber(existing, "ingreso")).toBe("00004150");
  });

  it("Genera numero egreso desde vacio", () => {
    expect(generateTicketNumber([], "egreso")).toBe("001628");
  });

  it("Genera numero egreso desde existentes", () => {
    const existing = [{ ticket_number: "001628" }, { ticket_number: "001629" }];
    expect(generateTicketNumber(existing, "egreso")).toBe("001630");
  });

  it("Maneja numeros no consecutivos", () => {
    const existing = [
      { ticket_number: "00004100" },
      { ticket_number: "00004150" },
    ];
    expect(generateTicketNumber(existing, "ingreso")).toBe("00004151");
  });
});

describe("isValidTicketNumber", () => {
  it("Valida numero ingreso correcto (8 digitos)", () => {
    expect(isValidTicketNumber("00004150", "ingreso")).toBe(true);
  });

  it("Invalida numero ingreso corto", () => {
    expect(isValidTicketNumber("4150", "ingreso")).toBe(false);
  });

  it("Invalida numero con letras", () => {
    expect(isValidTicketNumber("0000ABCD", "ingreso")).toBe(false);
  });

  it("Valida numero egreso correcto (6 digitos)", () => {
    expect(isValidTicketNumber("001628", "egreso")).toBe(true);
  });
});

describe("isTicketOverdue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-03T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("Boleta pendiente > 30 dias es overdue", () => {
    expect(
      isTicketOverdue({
        status: "pendiente",
        created_at: "2026-03-03T12:00:00.000Z",
      })
    ).toBe(true);
  });

  it("Boleta pendiente < 30 dias no es overdue", () => {
    expect(
      isTicketOverdue({
        status: "pendiente",
        created_at: "2026-03-05T12:00:00.000Z",
      })
    ).toBe(false);
  });

  it("Boleta pagada nunca es overdue", () => {
    expect(
      isTicketOverdue({
        status: "pagada",
        created_at: "2026-01-01T12:00:00.000Z",
      })
    ).toBe(false);
  });

  it("Boleta cancelada nunca es overdue", () => {
    expect(
      isTicketOverdue({
        status: "cancelada",
        created_at: "2026-01-01T12:00:00.000Z",
      })
    ).toBe(false);
  });

  it("Threshold personalizado funciona", () => {
    expect(
      isTicketOverdue(
        {
          status: "pendiente",
          created_at: "2026-03-23T12:00:00.000Z",
        },
        10
      )
    ).toBe(true);
  });
});

describe("getTicketAge", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-04-03T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("Calcula antiguedad correctamente", () => {
    expect(getTicketAge("2026-03-29T12:00:00.000Z")).toBe(5);
  });
});

describe("filterTickets", () => {
  const mixedTickets: Ticket[] = [
    createMockTicket({
      id: "t1",
      ticket_number: "00005001",
      ticket_type: "ingreso",
      status: "pendiente",
      currency: "ARS",
      client_id: "client-a",
      created_at: "2026-01-10T10:00:00.000Z",
    }),
    createMockTicket({
      id: "t2",
      ticket_number: "00006001",
      ticket_type: "egreso",
      status: "pagada",
      currency: "USD",
      client_id: "client-b",
      created_at: "2026-02-15T10:00:00.000Z",
    }),
    createMockTicket({
      id: "t3",
      ticket_number: "00005002",
      ticket_type: "ingreso",
      status: "pagada",
      currency: "ARS",
      client_id: "client-a",
      created_at: "2026-03-01T10:00:00.000Z",
    }),
    createMockTicket({
      id: "t4",
      ticket_number: "00006002",
      ticket_type: "egreso",
      status: "pendiente",
      currency: "ARS",
      client_id: null,
      created_at: "2026-03-20T10:00:00.000Z",
    }),
    createMockTicket({
      id: "t5",
      ticket_number: "00005003",
      ticket_type: "ingreso",
      status: "cancelada",
      currency: "USD",
      client_id: "client-c",
      created_at: "2026-04-01T10:00:00.000Z",
    }),
  ];

  it("Filtra por tipo", () => {
    const ingresos = filterTickets(mixedTickets, { type: "ingreso" });
    const egresos = filterTickets(mixedTickets, { type: "egreso" });
    expect(ingresos.map((t) => t.id)).toEqual(["t1", "t3", "t5"]);
    expect(egresos.map((t) => t.id)).toEqual(["t2", "t4"]);
  });

  it("Filtra por estado", () => {
    const result = filterTickets(mixedTickets, { status: "pendiente" });
    expect(result.map((t) => t.id)).toEqual(["t1", "t4"]);
  });

  it("Filtra por moneda", () => {
    const result = filterTickets(mixedTickets, { currency: "ARS" });
    expect(result.map((t) => t.id)).toEqual(["t1", "t3", "t4"]);
  });

  it("Filtra por cliente", () => {
    const result = filterTickets(mixedTickets, { clientId: "client-a" });
    expect(result.map((t) => t.id)).toEqual(["t1", "t3"]);
  });

  it("Filtra por rango de fechas", () => {
    const result = filterTickets(mixedTickets, {
      dateFrom: "2026-02-01T00:00:00.000Z",
      dateTo: "2026-03-31T23:59:59.999Z",
    });
    expect(result.map((t) => t.id).sort()).toEqual(["t2", "t3", "t4"]);
  });

  it("Busqueda por numero de boleta no distingue mayusculas", () => {
    const withLetters = [
      createMockTicket({
        id: "alpha",
        ticket_number: "EGR000001",
      }),
    ];
    expect(
      filterTickets(withLetters, { searchTerm: "egr" }).map((t) => t.id)
    ).toEqual(["alpha"]);
    expect(
      filterTickets(withLetters, { searchTerm: "EGR000" }).map((t) => t.id)
    ).toEqual(["alpha"]);
  });

  it('Filtro "all" no filtra', () => {
    expect(filterTickets(mixedTickets, { type: "all" })).toEqual(mixedTickets);
  });
});

describe("getTicketsSummary", () => {
  it("Resumen cuenta totales correctos", () => {
    const tickets: Ticket[] = [
      createMockTicket({
        id: "a",
        currency: "ARS",
        status: "pendiente",
        total_amount: 100,
      }),
      createMockTicket({
        id: "b",
        currency: "USD",
        status: "pagada",
        total_amount: 200,
      }),
      createMockTicket({
        id: "c",
        currency: "ARS",
        status: "cancelada",
        total_amount: 500,
      }),
      createMockTicket({
        id: "d",
        currency: "ARS",
        status: "pagada",
        total_amount: 50,
      }),
      createMockTicket({
        id: "e",
        currency: "USD",
        status: "pendiente",
        total_amount: 75,
      }),
    ];
    expect(getTicketsSummary(tickets)).toEqual({
      totalTickets: 5,
      pendingTickets: 2,
      paidTickets: 2,
      canceledTickets: 1,
      totalAmountARS: 150,
      totalAmountUSD: 275,
      pendingAmountARS: 100,
      pendingAmountUSD: 75,
    });
  });
});

describe("calculateTicketStats", () => {
  it("Stats calcula ventas/compras/comisiones", () => {
    const tickets: Ticket[] = [
      createMockTicket({
        id: "1",
        ticket_type: "egreso",
        status: "pagada",
        currency: "ARS",
        total_amount: 1000,
        commission_amount: 50,
      }),
      createMockTicket({
        id: "2",
        ticket_type: "egreso",
        status: "pagada",
        currency: "USD",
        total_amount: 200,
        commission_amount: 10,
      }),
      createMockTicket({
        id: "3",
        ticket_type: "ingreso",
        status: "pagada",
        currency: "ARS",
        total_amount: 300,
        commission_amount: 0,
      }),
      createMockTicket({
        id: "4",
        ticket_type: "ingreso",
        status: "pagada",
        currency: "USD",
        total_amount: 400,
        commission_amount: 0,
      }),
      createMockTicket({
        id: "5",
        ticket_type: "egreso",
        status: "pendiente",
        currency: "ARS",
        total_amount: 150,
        commission_amount: 0,
      }),
      createMockTicket({
        id: "6",
        ticket_type: "ingreso",
        status: "pendiente",
        currency: "USD",
        total_amount: 80,
        commission_amount: 0,
      }),
    ];
    expect(calculateTicketStats(tickets)).toEqual({
      totalTickets: 6,
      totalIngresos: 3,
      totalEgresos: 3,
      totalSalesARS: 1000,
      totalSalesUSD: 200,
      totalPurchasesARS: 300,
      totalPurchasesUSD: 400,
      pendingCollectionARS: 150,
      pendingCollectionUSD: 0,
      pendingPaymentARS: 0,
      pendingPaymentUSD: 80,
      totalCommissionsARS: 50,
      totalCommissionsUSD: 10,
    });
  });
});

describe("formatTicketType, formatTicketStatus, getStatusBadgeColor", () => {
  it("Formateo tipo y estado", () => {
    expect(formatTicketType("ingreso")).toBe("Ingreso (Compra)");
    expect(formatTicketType("egreso")).toBe("Egreso (Venta)");
    expect(formatTicketStatus("pendiente")).toBe("Pendiente");
    expect(formatTicketStatus("pagada")).toBe("Pagada");
    expect(formatTicketStatus("cancelada")).toBe("Cancelada");
    expect(getStatusBadgeColor("pendiente")).toBe(
      "bg-yellow-100 text-yellow-800"
    );
    expect(getStatusBadgeColor("pagada")).toBe("bg-green-100 text-green-800");
    expect(getStatusBadgeColor("cancelada")).toBe(
      "bg-red-100 text-red-800"
    );
  });
});
