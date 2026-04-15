# Sistema de Descuentos - Refactorización Completa

## 📋 Resumen

Se refactorizó el sistema de descuentos para usar un **descuento global a nivel de boleta** en lugar de descuentos individuales por item. Esto simplifica los cálculos y mejora la experiencia de usuario.

---

## 🔄 Cambios Implementados

### **1. Modelo de Descuentos**

#### **Antes (❌ Descuentos por Item)**

```typescript
// Cada item tenía su propio descuento
ticket_items {
  discount_percentage: 67,
  line_total: 2372.88 // Ya con descuento aplicado
}

// Problema: Difícil de calcular y validar
subtotal = suma de line_total (con descuentos)
total = subtotal (sin restar nada más)
```

#### **Ahora (✅ Descuento Global)**

```typescript
// Items sin descuento
ticket_items {
  discount_percentage: 0,
  line_total: 7190.56 // Sin descuento
}

// Descuento a nivel de boleta
tickets {
  subtotal: 7190.56,
  discount_percentage: 67,
  discount_amount: 4817.68,
  total_amount: 2372.88
}

// Fórmula simple:
total = subtotal - discount_amount
```

---

## 📂 Archivos Modificados

### **1. `components/tickets/ticket-form.tsx`**

#### **Estado Agregado:**

```typescript
const [globalDiscountPercentage, setGlobalDiscountPercentage] =
  useState<number>(0);
```

#### **Cálculo de Totales:**

```typescript
// Antes:
const subtotal = formMaterials.reduce((sum, item) => sum + item.subtotal, 0);
const totalDiscount = formMaterials.reduce(...); // Suma descuentos por item
const total = subtotal; // ❌ No restaba descuentos

// Ahora:
const subtotal = formMaterials.reduce((sum, item) => sum + item.subtotal, 0);
const discountAmount = (subtotal * globalDiscountPercentage) / 100;
const total = subtotal - discountAmount; // ✅ Total correcto
```

#### **Datos Enviados:**

```typescript
const ticketData = {
  subtotal,
  discount_percentage: globalDiscountPercentage, // ✅ Descuento global
  discount_amount: discountAmount, // ✅ Monto calculado
  total_amount: total, // ✅ Total = subtotal - descuento
  items: formMaterials.map((item) => ({
    discount_percentage: 0, // ✅ Ya no usamos descuentos por item
    line_total: item.subtotal,
  })),
};
```

#### **UI - Campo de Descuento Global:**

```tsx
<div className="flex items-center justify-between gap-4">
  <Label htmlFor="globalDiscount">Descuento (%):</Label>
  <Input
    id="globalDiscount"
    type="number"
    step="0.01"
    min="0"
    max="100"
    value={globalDiscountPercentage || ""}
    onChange={(e) =>
      setGlobalDiscountPercentage(parseFloat(e.target.value) || 0)
    }
    className="w-24 text-right"
  />
</div>;

{
  /* Muestra el monto del descuento solo si > 0 */
}
{
  globalDiscountPercentage > 0 && (
    <div className="flex justify-between">
      <span>Descuento:</span>
      <span className="text-destructive">
        -{PricingService.formatCurrency(discountAmount, currency)}
      </span>
    </div>
  );
}
```

---

### **2. `components/tickets/ticket-items-form.tsx`**

#### **Campo Eliminado:**

- ❌ Se eliminó el campo "Descuento (%)" de cada item individual
- ✅ Ahora solo tiene: Material, Cantidad, Precio Unitario, Subtotal

#### **Grid Actualizado:**

```tsx
// Antes: 3 columnas (Cantidad, Precio, Descuento)
<div className="grid grid-cols-1 md:grid-cols-3 gap-4">

// Ahora: 2 columnas (Cantidad, Precio)
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
```

---

### **3. `components/ui/button.tsx`**

#### **Cursor Pointer Global:**

```typescript
const buttonVariants = cva(
  "... cursor-pointer disabled:pointer-events-none ..."
  // ✅ Ahora TODOS los botones tienen cursor-pointer por defecto
);
```

**Beneficio:** No es necesario agregar `cursor-pointer` manualmente a cada botón en toda la aplicación.

---

## 🧮 Lógica de Cálculo

### **Ejemplo Práctico:**

#### **Datos de Entrada:**

- Material: Chatarra de Hierro
- Cantidad: 8 kg
- Precio Unitario: $898.82/kg
- **Descuento Global: 67%**

#### **Cálculos:**

1. **Subtotal del Item:**

   ```
   line_total = cantidad × precio_unitario
   line_total = 8 × 898.82 = $7,190.56
   ```

2. **Subtotal de la Boleta:**

   ```
   subtotal = suma de todos los line_total
   subtotal = $7,190.56
   ```

3. **Monto del Descuento:**

   ```
   discount_amount = subtotal × (discount_percentage / 100)
   discount_amount = 7,190.56 × 0.67 = $4,817.68
   ```

4. **Total Final:**
   ```
   total_amount = subtotal - discount_amount
   total_amount = 7,190.56 - 4,817.68 = $2,372.88 ✅
   ```

---

## ✅ Validación Zod

### **Schema en `lib/validations/ticket.validation.ts`:**

```typescript
.refine(
  (data) => {
    const expectedTotal = data.subtotal - data.discount_amount;
    return Math.abs(data.total_amount - expectedTotal) < 0.01;
  },
  {
    message: "El total no coincide con subtotal - descuento",
    path: ["ticketData", "total_amount"],
  }
)
```

### **Verificación:**

```
total_amount = subtotal - discount_amount
2,372.88 = 7,190.56 - 4,817.68 ✅
```

---

## 🎨 Interfaz de Usuario

### **Vista del Formulario:**

```
┌─────────────────────────────────────────────┐
│ Items de la Boleta                          │
├─────────────────────────────────────────────┤
│ Material: Chatarra de Hierro                │
│ Cantidad: 8 kg    Precio: $898.82          │
│ Subtotal: $7,190.56                         │
├─────────────────────────────────────────────┤
│ Resumen                                     │
│ Subtotal:        $7,190.56                  │
│ Descuento (%): [  67  ]                     │
│ Descuento:      -$4,817.68                  │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│ Total:           $2,372.88 ✅               │
└─────────────────────────────────────────────┘
```

---

## 🔧 Migración de Datos

### **⚠️ Importante:**

Si ya existen boletas con descuentos a nivel de item en la base de datos, se recomienda:

1. **Ejecutar un script de migración** para recalcular:

   - `subtotal` (sin descuentos)
   - `discount_percentage` (promedio ponderado)
   - `discount_amount` (monto total)
   - `total_amount` (subtotal - descuento)

2. **O simplemente aceptar** que las boletas antiguas tienen el modelo anterior y las nuevas usan el modelo nuevo.

**Sugerencia:** Usar el modelo nuevo solo para boletas futuras.

---

## 📊 Ventajas del Nuevo Sistema

| Característica  | Antes                               | Ahora                    |
| --------------- | ----------------------------------- | ------------------------ |
| **Cálculo**     | Complejo (suma descuentos por item) | Simple (subtotal × %)    |
| **UI**          | Campo por cada item                 | Un solo campo global     |
| **Validación**  | Difícil de verificar                | Fórmula clara y simple   |
| **UX**          | Confuso (muchos campos)             | Intuitivo (un descuento) |
| **Performance** | Recalcula por cada item             | Un cálculo final         |

---

## 🧪 Pruebas Recomendadas

### **Test 1: Boleta sin Descuento**

- Subtotal: $1,000
- Descuento: 0%
- Total esperado: $1,000 ✅

### **Test 2: Boleta con Descuento del 10%**

- Subtotal: $1,000
- Descuento: 10%
- Total esperado: $900 ✅

### **Test 3: Boleta con Descuento del 67%**

- Subtotal: $7,190.56
- Descuento: 67%
- Total esperado: $2,372.88 ✅

### **Test 4: Boleta con Múltiples Items**

- Item 1: 8 kg × $898.82 = $7,190.56
- Item 2: 5 kg × $500 = $2,500
- Subtotal: $9,690.56
- Descuento: 20%
- Descuento: -$1,938.11
- Total esperado: $7,752.45 ✅

---

## 📝 Notas Adicionales

### **Descuentos por Item (Futuro)**

Si en el futuro se necesita implementar descuentos por item **Y** descuento global:

```typescript
// 1. Calcular subtotal de cada item CON su descuento
const itemSubtotal = (quantity × unitPrice) × (1 - discount_percentage/100);

// 2. Sumar todos los subtotales
const subtotal = suma de itemSubtotal;

// 3. Aplicar descuento global
const discountAmount = subtotal × (globalDiscount / 100);
const total = subtotal - discountAmount;
```

Pero por ahora, **solo usamos descuento global** para mantenerlo simple.

---

## ✅ Checklist de Implementación

- [x] Agregar estado `globalDiscountPercentage` en `ticket-form.tsx`
- [x] Actualizar cálculo de totales
- [x] Modificar datos enviados al backend
- [x] Agregar campo de descuento global en UI
- [x] Eliminar campo de descuento por item en `ticket-items-form.tsx`
- [x] Actualizar grid de 3 a 2 columnas
- [x] Agregar `cursor-pointer` global a todos los botones
- [x] Verificar validación Zod
- [x] Probar con diferentes escenarios
- [x] Documentar cambios

---

## 🎯 Resultado Final

✅ **Sistema de descuentos simplificado y funcional**
✅ **Validación Zod correcta**
✅ **UI más limpia e intuitiva**
✅ **Todos los botones con cursor-pointer**
✅ **Cálculos precisos y fáciles de auditar**

---

**Fecha de Implementación:** Octubre 2025  
**Versión:** 2.0 (Sistema de Descuentos Global)
