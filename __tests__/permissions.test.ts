import { describe, it, expect } from 'vitest';
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getRolePermissions,
  canWrite,
  isReadOnly,
} from "@/lib/permissions";

describe("hasPermission", () => {
  it("Administrador tiene todos los permisos", () => {
    expect(hasPermission("Administrador", "delete:users")).toBe(true);
    expect(hasPermission("Administrador", "update:settings")).toBe(true);
    expect(hasPermission("Administrador", "view:dashboard:sensitive")).toBe(
      true
    );
    expect(hasPermission("Administrador", "manage:clients:payments")).toBe(
      true
    );
  });

  it("Operador tiene permisos operativos", () => {
    expect(hasPermission("Operador", "create:clients")).toBe(true);
    expect(hasPermission("Operador", "create:tickets")).toBe(true);
    expect(hasPermission("Operador", "view:cash:balances")).toBe(true);
  });

  it("Operador NO tiene permisos de admin", () => {
    expect(hasPermission("Operador", "delete:clients")).toBe(false);
    expect(hasPermission("Operador", "create:users")).toBe(false);
    expect(hasPermission("Operador", "view:dashboard:sensitive")).toBe(false);
  });

  it("Consultor solo tiene permisos de lectura", () => {
    expect(hasPermission("Consultor", "view:dashboard")).toBe(true);
    expect(hasPermission("Consultor", "view:clients")).toBe(true);
    expect(hasPermission("Consultor", "view:materials")).toBe(true);
  });

  it("Consultor NO tiene permisos financieros", () => {
    expect(hasPermission("Consultor", "view:clients:financials")).toBe(false);
    expect(hasPermission("Consultor", "view:cash:balances")).toBe(false);
  });

  it("Consultor NO puede crear nada", () => {
    expect(hasPermission("Consultor", "create:clients")).toBe(false);
    expect(hasPermission("Consultor", "create:tickets")).toBe(false);
    expect(hasPermission("Consultor", "create:cash")).toBe(false);
  });

  it("Rol inexistente retorna false", () => {
    expect(hasPermission("Inexistente" as any, "view:dashboard")).toBe(false);
  });

  it("Operador no puede exportar reportes", () => {
    expect(hasPermission("Operador", "export:reports")).toBe(false);
  });

  it("Admin puede exportar reportes", () => {
    expect(hasPermission("Administrador", "export:reports")).toBe(true);
  });

  it("Operador no puede ver dashboard:sensitive", () => {
    expect(hasPermission("Operador", "view:dashboard:sensitive")).toBe(false);
  });
});

describe("hasAnyPermission", () => {
  it("hasAnyPermission con al menos uno valido", () => {
    expect(
      hasAnyPermission("Operador", ["delete:users", "view:clients"])
    ).toBe(true);
  });

  it("hasAnyPermission con ninguno valido", () => {
    expect(
      hasAnyPermission("Consultor", ["create:tickets", "delete:clients"])
    ).toBe(false);
  });
});

describe("hasAllPermissions", () => {
  it("hasAllPermissions todos presentes", () => {
    expect(
      hasAllPermissions("Administrador", ["view:dashboard", "create:users"])
    ).toBe(true);
  });

  it("hasAllPermissions falta uno", () => {
    expect(
      hasAllPermissions("Operador", ["view:tickets", "delete:users"])
    ).toBe(false);
  });
});

describe("getRolePermissions", () => {
  it("getRolePermissions retorna array correcto", () => {
    expect(getRolePermissions("Administrador").length).toBeGreaterThanOrEqual(
      30
    );
  });

  it("getRolePermissions consultor < operador < admin", () => {
    const consultor = getRolePermissions("Consultor").length;
    const operador = getRolePermissions("Operador").length;
    const admin = getRolePermissions("Administrador").length;
    expect(consultor).toBeLessThan(operador);
    expect(operador).toBeLessThan(admin);
  });
});

describe("canWrite", () => {
  it("canWrite Administrador en clients", () => {
    expect(canWrite("Administrador", "clients")).toBe(true);
  });

  it("canWrite Operador en clients", () => {
    expect(canWrite("Operador", "clients")).toBe(true);
  });

  it("canWrite Consultor en clients", () => {
    expect(canWrite("Consultor", "clients")).toBe(false);
  });

  it("canWrite Operador en users", () => {
    expect(canWrite("Operador", "users")).toBe(false);
  });

  it("canWrite Operador en cash", () => {
    expect(canWrite("Operador", "cash")).toBe(true);
  });
});

describe("isReadOnly", () => {
  it("isReadOnly Consultor en clients", () => {
    expect(isReadOnly("Consultor", "clients")).toBe(true);
  });

  it("isReadOnly Consultor en materials", () => {
    expect(isReadOnly("Consultor", "materials")).toBe(true);
  });

  it("isReadOnly Operador en clients", () => {
    expect(isReadOnly("Operador", "clients")).toBe(false);
  });

  it("isReadOnly Admin en cualquier recurso", () => {
    expect(isReadOnly("Administrador", "clients")).toBe(false);
  });
});
