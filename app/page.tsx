"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { branding } from "@/lib/branding";
import { ArrowRight, Loader2, Package } from "lucide-react";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <Package className="w-6 h-6 text-primary-foreground" />
          </div>
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-primary" />
          <p className="text-muted-foreground">Cargando…</p>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Package className="h-5 w-5" aria-hidden />
            </div>
            <span className="text-lg font-semibold tracking-tight">
              {branding.productName}
            </span>
          </div>
          <Button asChild variant="default" size="sm">
            <Link href="/login">Iniciar sesión</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16 md:py-24">
        <p className="text-sm font-medium uppercase tracking-wider text-primary">
          ERP moderno para pymes
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance md:text-5xl">
          {branding.positioningShort}
        </h1>
        <p className="mt-2 text-xl font-medium text-emerald-600 dark:text-emerald-400">
          {branding.tagline}
        </p>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground text-pretty">
          {branding.positioningLong}
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Button asChild size="lg" className="gap-2">
            <Link href="/login">
              Entrar al panel
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">Acceso usuarios</Link>
          </Button>
        </div>

        <ul className="mt-16 grid gap-6 sm:grid-cols-3">
          {[
            { t: "Operaciones", d: "Boletas, movimientos y control operativo diario." },
            { t: "Inventario", d: "Stock, materiales y precios en un solo flujo." },
            { t: "Finanzas", d: "Caja, cuentas corrientes y reportes listos para decidir." },
          ].map((item) => (
            <li
              key={item.t}
              className="rounded-xl border border-border bg-card p-6 shadow-sm"
            >
              <h2 className="font-semibold text-foreground">{item.t}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.d}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        {branding.productName} — {branding.appSubtitleEs}
      </footer>
    </div>
  );
}
