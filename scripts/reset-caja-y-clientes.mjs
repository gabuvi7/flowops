#!/usr/bin/env node
/**
 * Reset caja + clientes (mismo efecto que scripts/reset-caja-y-clientes.sql).
 *
 * Requiere en .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY   (Settings → API → service_role; nunca en el cliente)
 *
 * Uso:
 *   node --env-file=.env.local scripts/reset-caja-y-clientes.mjs
 *
 * Sin service role, usá el SQL en Supabase SQL Editor.
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno.\n" +
      "Ejemplo: node --env-file=.env.local scripts/reset-caja-y-clientes.mjs\n\n" +
      "Alternativa: ejecutá scripts/reset-caja-y-clientes.sql en el SQL Editor de Supabase."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Borra todas las filas (Supabase exige un filtro en delete). */
async function deleteAll(table) {
  const { error, count } = await supabase
    .from(table)
    .delete({ count: "exact" })
    .not("id", "is", null);

  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }
  return count ?? 0;
}

async function main() {
  console.log("Reset caja + clientes…");

  const steps = [
    ["client_account_movements", () => deleteAll("client_account_movements")],
    ["cash_movements", () => deleteAll("cash_movements")],
    ["ticket_items", () => deleteAll("ticket_items")],
    ["tickets", () => deleteAll("tickets")],
    ["clients", () => deleteAll("clients")],
  ];

  for (const [name, fn] of steps) {
    const n = await fn();
    console.log(`  ${name}: ${n} filas eliminadas`);
  }

  console.log("Listo. Los números de boleta siguen usando MAX(ticket_number) vía generate_ticket_number.");
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
