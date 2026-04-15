import { describe, it, expect } from "vitest";
import {
  createClientSchema,
  searchClientSchema,
} from "@/lib/validations/client.schema";

const baseValidFisica = {
  client_type: "particular" as const,
  person_type: "persona_fisica" as const,
  first_name: "Juan",
  last_name: "Perez",
  business_name: "",
};

describe("createClientSchema", () => {
  it("persona física válida pasa", () => {
    expect(() => createClientSchema.parse(baseValidFisica)).not.toThrow();
  });

  it("persona jurídica válida pasa", () => {
    createClientSchema.parse({
      client_type: "particular",
      person_type: "persona_juridica",
      first_name: "",
      last_name: "",
      business_name: "Acme SA",
    });
  });

  it("particular válido pasa", () => {
    createClientSchema.parse({
      client_type: "particular",
      person_type: "particular",
      first_name: "",
      last_name: "",
      business_name: "",
    });
  });

  it("persona física sin nombre falla", () => {
    const result = createClientSchema.safeParse({
      ...baseValidFisica,
      first_name: "",
    });
    expect(result.success).toBe(false);
  });

  it("persona física sin apellido falla", () => {
    const result = createClientSchema.safeParse({
      ...baseValidFisica,
      last_name: "",
    });
    expect(result.success).toBe(false);
  });

  it("persona jurídica sin razón social falla", () => {
    const result = createClientSchema.safeParse({
      client_type: "particular",
      person_type: "persona_juridica",
      first_name: "",
      last_name: "",
      business_name: "",
    });
    expect(result.success).toBe(false);
  });

  it("DNI de 8 dígitos pasa", () => {
    createClientSchema.parse({
      ...baseValidFisica,
      document_number: "12345678",
    });
  });

  it("CUIT con formato XX-XXXXXXXX-X pasa", () => {
    createClientSchema.parse({
      ...baseValidFisica,
      document_number: "20-12345678-9",
    });
  });

  it("CUIT de 11 dígitos se auto-formatea", () => {
    const parsed = createClientSchema.parse({
      ...baseValidFisica,
      document_number: "20123456789",
    });
    expect(parsed.document_number).toBe("20-12345678-9");
  });

  it("documento inválido falla", () => {
    const result = createClientSchema.safeParse({
      ...baseValidFisica,
      document_number: "123",
    });
    expect(result.success).toBe(false);
  });

  it("teléfono válido pasa", () => {
    createClientSchema.parse({
      ...baseValidFisica,
      phone: "+54 11 1234-5678",
    });
  });

  it("teléfono inválido falla", () => {
    const result = createClientSchema.safeParse({
      ...baseValidFisica,
      phone: "123",
    });
    expect(result.success).toBe(false);
  });

  it("comisión mayor a 100% falla", () => {
    const result = createClientSchema.safeParse({
      ...baseValidFisica,
      commission_rate: 101,
    });
    expect(result.success).toBe(false);
  });

  it("comisión negativa falla", () => {
    const result = createClientSchema.safeParse({
      ...baseValidFisica,
      commission_rate: -1,
    });
    expect(result.success).toBe(false);
  });
});

describe("searchClientSchema", () => {
  it("búsqueda con menos de 2 caracteres falla", () => {
    const result = searchClientSchema.safeParse({ query: "a" });
    expect(result.success).toBe(false);
  });
});
