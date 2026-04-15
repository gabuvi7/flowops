# 📥 Exportación de Movimientos Históricos de Caja

**Estado**: 🔴 Pendiente  
**Prioridad**: Media  
**Complejidad**: Media  
**Estimación**: 4-6 horas

---

## 📋 Contexto

Actualmente, el módulo de Cash utiliza una estrategia híbrida de paginación:

- ✅ Muestra los últimos **1000 movimientos** en pantalla
- ✅ Balance acumulado calculado correctamente
- ✅ Performance optimizada

Sin embargo, si hay **más de 1000 movimientos**, los más antiguos no son accesibles desde la UI.

---

## 🎯 Objetivo

Permitir a los usuarios descargar movimientos históricos de caja en formato CSV/Excel para:

1. **Auditorías** - Revisar movimientos antiguos
2. **Análisis** - Procesar datos en Excel/hojas de cálculo
3. **Reportes** - Generar reportes personalizados
4. **Backup** - Mantener respaldo de datos históricos

---

## 🔧 Opciones de Exportación Requeridas

### Opción 1: Exportar Todos los Movimientos ⭐

```
[Botón: "Exportar Todo"]
→ Descarga CSV con TODOS los movimientos de la BD
→ Sin límite de 1000
```

**Casos de uso:**

- Backup completo
- Auditoría anual
- Migración de datos

### Opción 2: Exportar por Rango de Fechas 📅

```
[Desde: 01/01/2024] [Hasta: 31/12/2024] [Exportar]
→ Descarga CSV con movimientos del período seleccionado
```

**Casos de uso:**

- Cierre mensual/trimestral
- Análisis de períodos específicos
- Declaraciones fiscales

### Opción 3: Exportar Vista Actual (Futuro)

```
[Botón: "Exportar Vista Actual"]
→ Descarga CSV con los movimientos actualmente filtrados/paginados
```

**Casos de uso:**

- Exportar solo ARS o USD
- Exportar solo ingresos o egresos

---

## 🏗️ Arquitectura Sugerida

### Backend: API Route en Next.js

**Ubicación:** `app/api/cash/export/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { parse } from "json2csv";

export async function POST(request: NextRequest) {
  try {
    const { dateFrom, dateTo, currency, movementType } = await request.json();

    const supabase = createClient();

    // Query con filtros opcionales
    let query = supabase
      .from("cash_movements")
      .select("*")
      .order("created_at", { ascending: false });

    // Aplicar filtros si existen
    if (dateFrom) query = query.gte("created_at", dateFrom);
    if (dateTo) query = query.lte("created_at", dateTo);
    if (currency) query = query.eq("currency", currency);
    if (movementType) query = query.eq("movement_type", movementType);

    const { data, error } = await query;

    if (error) throw error;

    // Formatear datos para CSV
    const formattedData = data.map((movement) => ({
      Fecha: new Date(movement.created_at).toLocaleDateString("es-AR"),
      Hora: new Date(movement.created_at).toLocaleTimeString("es-AR"),
      Tipo: movement.movement_type,
      Moneda: movement.currency,
      Monto: movement.amount,
      Categoría: movement.category,
      Descripción: movement.description,
    }));

    // Convertir a CSV
    const csv = parse(formattedData, {
      fields: [
        "Fecha",
        "Hora",
        "Tipo",
        "Moneda",
        "Monto",
        "Categoría",
        "Descripción",
      ],
    });

    // Generar nombre de archivo
    const filename = `movimientos_caja_${
      new Date().toISOString().split("T")[0]
    }.csv`;

    // Retornar CSV
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error al exportar movimientos:", error);
    return NextResponse.json(
      { error: "Error al exportar movimientos" },
      { status: 500 }
    );
  }
}
```

---

### Frontend: Componente de Exportación

**Ubicación:** `components/cash/cash-export-dialog.tsx`

```typescript
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Loader2 } from "lucide-react";

export function CashExportDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<"all" | "range">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currency, setCurrency] = useState<"all" | "ARS" | "USD">("all");

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const response = await fetch("/api/cash/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateFrom: exportType === "range" ? dateFrom : undefined,
          dateTo: exportType === "range" ? dateTo : undefined,
          currency: currency !== "all" ? currency : undefined,
        }),
      });

      if (!response.ok) throw new Error("Error al exportar");

      // Descargar archivo
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `movimientos_caja_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setIsOpen(false);
    } catch (error) {
      console.error("Error al exportar:", error);
      alert("Error al exportar movimientos");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Exportar Movimientos de Caja</DialogTitle>
          <DialogDescription>
            Descarga un archivo CSV con los movimientos seleccionados
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Tipo de exportación */}
          <div className="space-y-2">
            <Label>Tipo de Exportación</Label>
            <Select value={exportType} onValueChange={setExportType as any}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los movimientos</SelectItem>
                <SelectItem value="range">Rango de fechas</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Rango de fechas (si aplica) */}
          {exportType === "range" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Desde</Label>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Hasta</Label>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Filtro por moneda */}
          <div className="space-y-2">
            <Label>Moneda</Label>
            <Select value={currency} onValueChange={setCurrency as any}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las monedas</SelectItem>
                <SelectItem value="ARS">Solo ARS</SelectItem>
                <SelectItem value="USD">Solo USD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

### Integración en `cash-management.tsx`

```typescript
import { CashExportDialog } from "./cash-export-dialog";

// En el header, junto al botón "Nuevo Movimiento"
<div className="flex justify-between items-center">
  <div>
    <h2>Control de Caja</h2>
    <p>Gestione los movimientos de efectivo</p>
  </div>
  <div className="flex gap-2">
    <CashExportDialog /> {/* ← Nuevo botón */}
    {can("create:cash") && (
      <Button onClick={() => setIsDialogOpen(true)}>
        <Plus className="w-4 h-4 mr-2" />
        Nuevo Movimiento
      </Button>
    )}
  </div>
</div>;
```

---

## 📊 Formato del CSV Exportado

### Estructura del Archivo

```csv
Fecha,Hora,Tipo,Moneda,Monto,Categoría,Descripción,Balance Acumulado
09/10/2025,04:57 PM,Egreso,ARS,1231.00,Servicios,asaas,$1.498.769,00
09/10/2025,04:48 PM,Ingreso,ARS,1500000.00,Transferencia,test,$1.500.000,00
01/10/2025,10:05 PM,Ingreso,USD,1225.00,Venta Material,Test ingreso en dólares,U$S1.225,00
```

### Campos Incluidos

| Campo               | Descripción                    | Ejemplo       |
| ------------------- | ------------------------------ | ------------- |
| `Fecha`             | Fecha del movimiento           | 09/10/2025    |
| `Hora`              | Hora del movimiento            | 04:57 PM      |
| `Tipo`              | Ingreso o Egreso               | Egreso        |
| `Moneda`            | ARS o USD                      | ARS           |
| `Monto`             | Monto del movimiento           | 1231.00       |
| `Categoría`         | Categoría del movimiento       | Servicios     |
| `Descripción`       | Descripción detallada          | asaas         |
| `Balance Acumulado` | Balance después del movimiento | $1.498.769,00 |

---

## 🔐 Consideraciones de Seguridad

### 1. **Autenticación**

```typescript
// Verificar que el usuario esté autenticado
const {
  data: { user },
} = await supabase.auth.getUser();
if (!user) {
  return NextResponse.json({ error: "No autorizado" }, { status: 401 });
}
```

### 2. **Permisos**

```typescript
// Verificar que tenga permisos de lectura de caja
const { data: userProfile } = await supabase
  .from("users")
  .select("role")
  .eq("id", user.id)
  .single();

if (!["Administrador", "Operador"].includes(userProfile.role)) {
  return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
}
```

### 3. **Rate Limiting**

```typescript
// Limitar a 5 exportaciones por minuto por usuario
// Usar Redis o similar para tracking
```

### 4. **Validación de Fechas**

```typescript
// Validar que dateFrom < dateTo
if (dateFrom && dateTo && new Date(dateFrom) > new Date(dateTo)) {
  return NextResponse.json(
    { error: "Fecha desde debe ser anterior a fecha hasta" },
    { status: 400 }
  );
}
```

---

## 📦 Dependencias Necesarias

### 1. **json2csv** (Generación de CSV)

```bash
npm install json2csv
npm install --save-dev @types/json2csv
```

### 2. **Alternativa: Papa Parse**

```bash
npm install papaparse
npm install --save-dev @types/papaparse
```

---

## 🎨 Mejoras Opcionales Futuras

### 1. **Múltiples Formatos**

- CSV (estándar)
- Excel (.xlsx) - usar `exceljs`
- PDF (reporte formateado) - usar `jspdf`

### 2. **Balance Acumulado en Exportación**

```typescript
// Calcular balance acumulado en el export
// Igual que en el frontend pero para todo el dataset
```

### 3. **Exportación Asíncrona para Grandes Volúmenes**

```typescript
// Si hay > 10,000 movimientos:
// 1. Crear job en cola (Bull/BullMQ)
// 2. Procesar en background
// 3. Enviar email con link de descarga
```

### 4. **Previsualización**

```typescript
// Mostrar las primeras 10 filas antes de exportar
// Para confirmar que es lo que el usuario quiere
```

### 5. **Plantillas de Exportación**

```typescript
// Guardar configuraciones de exportación frecuentes
// Ej: "Cierre Mensual", "Reporte Anual", etc.
```

---

## ✅ Checklist de Implementación

Cuando se implemente esta feature, seguir estos pasos:

- [ ] Instalar dependencia `json2csv`
- [ ] Crear API route `/api/cash/export/route.ts`
- [ ] Implementar query con filtros en backend
- [ ] Agregar autenticación y validación de permisos
- [ ] Crear componente `CashExportDialog`
- [ ] Integrar botón de exportación en `cash-management.tsx`
- [ ] Agregar tests para API route
- [ ] Documentar en guía de usuario
- [ ] Agregar loading states y error handling
- [ ] Probar con diferentes volúmenes de datos (100, 1K, 10K movimientos)

---

## 🐛 Issues Conocidos a Considerar

### 1. **Encoding UTF-8**

```typescript
// Asegurar UTF-8 con BOM para Excel en Windows
const csv = "\uFEFF" + parse(formattedData);
```

### 2. **Límite de Memoria**

```typescript
// Si hay > 50K movimientos, considerar streaming
// O exportación en chunks con ZIP
```

### 3. **Timeout en Vercel**

```typescript
// Vercel tiene timeout de 10s en hobby plan
// Para grandes exportaciones, usar Edge Functions o
// implementar con queue worker
```

---

## 📚 Referencias

- [json2csv Documentation](https://www.npmjs.com/package/json2csv)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [Supabase Query Filters](https://supabase.com/docs/reference/javascript/using-filters)
- [CSV Format Specification](https://datatracker.ietf.org/doc/html/rfc4180)

---

**Última Actualización:** 09/10/2025  
**Autor:** Sistema  
**Revisión:** Pendiente
