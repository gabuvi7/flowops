import { describe, it, expect } from "vitest";
import {
  formatDataForExport,
  renameColumns,
  ExportPipeline,
  createExportPipeline,
} from "@/lib/services/export.service";

describe("formatDataForExport", () => {
  it("Formatea null/undefined como \"\"", () => {
    const row = { a: null, b: undefined } as Record<string, unknown>;
    const [out] = formatDataForExport([row]);
    expect(out.a).toBe("");
    expect(out.b).toBe("");
  });

  it("Formatea booleanos como Si/No", () => {
    const [out] = formatDataForExport([{ ok: true, bad: false }]);
    expect(out.ok).toBe("Sí");
    expect(out.bad).toBe("No");
  });

  it("Usa formatter custom si existe", () => {
    const [out] = formatDataForExport([{ n: 42 }], {
      n: (v) => `x${v}`,
    });
    expect(out.n).toBe("x42");
  });
});

describe("renameColumns", () => {
  it("Renombra columnas correctamente", () => {
    const data = [{ oldName: 1, other: 2 }];
    const renamed = renameColumns(data, { oldName: "nuevo" });
    expect(renamed[0]).toEqual({ nuevo: 1, other: 2 });
  });

  it("Columna sin mapeo queda igual", () => {
    const data = [{ a: 1, b: 2 }];
    const renamed = renameColumns(data, { a: "alpha" });
    expect(renamed[0]).toEqual({ alpha: 1, b: 2 });
  });
});

describe("ExportPipeline", () => {
  it("Pipeline: transform encadenado", () => {
    const pipeline = new ExportPipeline([{ x: 1 }, { x: 2 }])
      .transform((rows) => rows.map((r) => ({ ...r, x: r.x + 1 })))
      .transform((rows) => rows.map((r) => ({ ...r, x: r.x * 2 })));
    expect(pipeline.get()).toEqual([{ x: 4 }, { x: 6 }]);
  });

  it("Pipeline: filter + select", () => {
    const result = createExportPipeline([
      { id: 1, name: "a", extra: true },
      { id: 2, name: "b", extra: false },
    ])
      .filter((row) => row.id === 1)
      .select(["id", "name"])
      .get();
    expect(result).toEqual([{ id: 1, name: "a" }]);
  });

  it("Pipeline: rename + format", () => {
    const result = createExportPipeline([{ active: true, label: "z" }])
      .rename({ active: "activo", label: "etiqueta" })
      .format()
      .get();
    expect(result).toEqual([{ activo: "Sí", etiqueta: "z" }]);
  });

  it("Pipeline: data vacia retorna vacio", () => {
    expect(new ExportPipeline([]).get()).toEqual([]);
  });
});

describe("createExportPipeline", () => {
  it("createExportPipeline crea instancia", () => {
    const p = createExportPipeline([{ a: 1 }]);
    expect(p).toBeInstanceOf(ExportPipeline);
  });
});
