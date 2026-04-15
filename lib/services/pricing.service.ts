/**
 * Servicio de Cálculos de Precios
 *
 * Contiene toda la lógica de negocio relacionada con cálculos de precios,
 * descuentos, totales, comisiones, etc.
 *
 * @module services/pricing
 */

/**
 * Calcula el total de una línea de material
 *
 * @param quantity - Cantidad del material
 * @param unitPrice - Precio unitario
 * @param discountPercentage - Porcentaje de descuento (0-100)
 * @returns Total calculado (cantidad × precio - descuento)
 *
 * @example
 * ```typescript
 * const total = calculateLineTotal(10, 100, 10);
 * // Returns: 900 (10 × 100 - 10%)
 * ```
 */
export function calculateLineTotal(
  quantity: number,
  unitPrice: number,
  discountPercentage: number = 0
): number {
  if (quantity < 0 || unitPrice < 0 || discountPercentage < 0) {
    throw new Error("Los valores no pueden ser negativos");
  }

  if (discountPercentage > 100) {
    throw new Error("El descuento no puede ser mayor a 100%");
  }

  const subtotal = quantity * unitPrice;
  const discountAmount = subtotal * (discountPercentage / 100);

  return subtotal - discountAmount;
}

/**
 * Calcula el monto del descuento aplicado
 *
 * @param quantity - Cantidad del material
 * @param unitPrice - Precio unitario
 * @param discountPercentage - Porcentaje de descuento (0-100)
 * @returns Monto del descuento en la misma moneda
 *
 * @example
 * ```typescript
 * const discount = calculateDiscountAmount(10, 100, 10);
 * // Returns: 100 (10% de 1000)
 * ```
 */
export function calculateDiscountAmount(
  quantity: number,
  unitPrice: number,
  discountPercentage: number
): number {
  const subtotal = quantity * unitPrice;
  return subtotal * (discountPercentage / 100);
}

/**
 * Calcula el total de múltiples líneas de materiales
 *
 * @param items - Array de items con quantity, unitPrice y discountPercentage
 * @returns Total sumado de todas las líneas
 *
 * @example
 * ```typescript
 * const items = [
 *   { quantity: 10, unitPrice: 100, discountPercentage: 10 },
 *   { quantity: 5, unitPrice: 200, discountPercentage: 0 }
 * ];
 * const total = calculateMultiLineTotal(items);
 * // Returns: 1900 (900 + 1000)
 * ```
 */
export function calculateMultiLineTotal(
  items: Array<{
    quantity: number;
    unitPrice: number;
    discountPercentage?: number;
  }>
): number {
  return items.reduce((total, item) => {
    return (
      total +
      calculateLineTotal(
        item.quantity,
        item.unitPrice,
        item.discountPercentage || 0
      )
    );
  }, 0);
}

/**
 * Calcula el total de descuentos aplicados
 *
 * @param items - Array de items con quantity, unitPrice y discountPercentage
 * @returns Total de descuentos aplicados
 */
export function calculateTotalDiscount(
  items: Array<{
    quantity: number;
    unitPrice: number;
    discountPercentage?: number;
  }>
): number {
  return items.reduce((total, item) => {
    return (
      total +
      calculateDiscountAmount(
        item.quantity,
        item.unitPrice,
        item.discountPercentage || 0
      )
    );
  }, 0);
}

/**
 * Calcula la comisión para un cliente especial
 *
 * @param amount - Monto total
 * @param commissionPercentage - Porcentaje de comisión (0-100)
 * @returns Monto de la comisión
 *
 * @example
 * ```typescript
 * const commission = calculateCommission(10000, 5);
 * // Returns: 500 (5% de 10000)
 * ```
 */
export function calculateCommission(
  amount: number,
  commissionPercentage: number
): number {
  if (amount < 0 || commissionPercentage < 0) {
    throw new Error("Los valores no pueden ser negativos");
  }

  if (commissionPercentage > 100) {
    throw new Error("La comisión no puede ser mayor a 100%");
  }

  return amount * (commissionPercentage / 100);
}

/**
 * Formatea un monto en la moneda especificada
 *
 * @param amount - Monto a formatear
 * @param currency - Moneda (ARS o USD)
 * @returns String formateado
 *
 * @example
 * ```typescript
 * formatCurrency(1234.56, 'ARS'); // "$1.234,56"
 * formatCurrency(1234.56, 'USD'); // "U$S1.234,56"
 * formatCurrency(-1234.56, 'USD'); // "U$S-1.234,56"
 * ```
 */
export function formatCurrency(
  amount: number,
  currency: "ARS" | "USD"
): string {
  // Formatear el número con separadores de miles y decimales (estilo argentino)
  // Usar locale 'de-DE' que usa punto para miles y coma para decimales
  // pero NO agrega símbolos de moneda automáticamente
  const formattedNumber = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  // Aplicar el símbolo de moneda correspondiente
  if (currency === "ARS") {
    return `$${formattedNumber}`;
  }

  return `U$S${formattedNumber}`;
}

/**
 * Calcula el precio promedio ponderado
 * Útil para calcular precios promedios de compra/venta
 *
 * @param prices - Array de { price, quantity }
 * @returns Precio promedio ponderado
 *
 * @example
 * ```typescript
 * const avgPrice = calculateWeightedAverage([
 *   { price: 100, quantity: 10 },
 *   { price: 120, quantity: 5 }
 * ]);
 * // Returns: 106.67 ((100*10 + 120*5) / 15)
 * ```
 */
export function calculateWeightedAverage(
  prices: Array<{ price: number; quantity: number }>
): number {
  if (prices.length === 0) return 0;

  const totalValue = prices.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalQuantity = prices.reduce((sum, item) => sum + item.quantity, 0);

  if (totalQuantity === 0) return 0;

  return totalValue / totalQuantity;
}

/**
 * Redondea un número a 2 decimales
 * Útil para trabajar con montos monetarios
 *
 * @param value - Valor a redondear
 * @returns Valor redondeado a 2 decimales
 */
export function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}
