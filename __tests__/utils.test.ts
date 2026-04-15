import { describe, it, expect } from 'vitest';
import { getClientDisplayName } from "@/lib/utils";

describe("getClientDisplayName", () => {
  it("persona física muestra nombre completo", () => {
    expect(
      getClientDisplayName({
        person_type: "persona_fisica",
        first_name: "Juan",
        last_name: "Pérez",
      })
    ).toBe("Juan Pérez");
  });

  it("persona jurídica muestra razón social", () => {
    expect(
      getClientDisplayName({
        person_type: "persona_juridica",
        business_name: "ACME S.A.",
      })
    ).toBe("ACME S.A.");
  });

  it("particular muestra Cliente Particular", () => {
    expect(
      getClientDisplayName({
        person_type: "particular",
      })
    ).toBe("Cliente Particular");
  });

  it("null retorna Sin cliente", () => {
    expect(getClientDisplayName(null)).toBe("Sin cliente");
  });

  it("undefined retorna Sin cliente", () => {
    expect(getClientDisplayName(undefined)).toBe("Sin cliente");
  });

  it("persona física sin nombre retorna Sin nombre", () => {
    expect(
      getClientDisplayName({
        person_type: "persona_fisica",
        first_name: "",
        last_name: "",
      })
    ).toBe("Sin nombre");
  });
});
