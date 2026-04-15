# Anexo: Funcionalidades agregadas fuera del alcance formal V1

**Proyecto:** Sistema de Control de Caja y Gestión de Inventario — Prensadora Marquez  
**Referencia:** `propuesta-comercial.md` (V1, §3.1 Alcance, §3.2 Exclusiones)  
**Propósito:** Registrar valor entregado no descripto explícitamente en el alcance contractual o que intersecta exclusiones (p. ej. reportes avanzados, notificaciones automatizadas).

**Nota metodológica:** Las horas son **estimaciones orientativas** de esfuerzo de diseño, implementación, pruebas manuales y ajustes. Sirven para transparencia comercial o futuras cotizaciones; no sustituyen un cronograma cerrado sin revisión técnica.

**Tarifa de referencia (propuesta):** USD 20 / hora (solo para columna de referencia económica).

---

## 1. Resumen ejecutivo

| Concepto | Horas estimadas | Referencia USD (20 USD/h) |
|----------|-----------------:|--------------------------:|
| Total funcionalidades extra (suma ítems) | **72–96** | **1.440 – 1.920** |

*Rango* porque algunos ítems se solapan en código (p. ej. dashboard y gráficos comparten capa de datos).

---

## 2. Detalle por ítem

| # | Funcionalidad / entregable | Descripción breve | Horas (est.) | Ref. USD |
|---|----------------------------|-------------------|-------------:|---------:|
| 1 | **Dashboard operativo** | Vista de inicio con KPIs, resumen del día, transacciones recientes, alertas de stock bajo y variantes por rol (p. ej. consultor). | 12–16 | 240–320 |
| 2 | **Visualizaciones en reportes** | Gráficos y agregaciones visuales (p. ej. Recharts) más allá de tablas exportables. Intersecta exclusión de *reportes avanzados*. | 8–12 | 160–240 |
| 3 | **Módulo de cuenta corriente (UI + flujos)** | Pantalla por cliente, movimientos, filtros, registro de pagos vía lógica atómica en base (RPC). La V1 describía creación automática de CC, no gestión completa en interfaz. | 14–18 | 280–360 |
| 4 | **RBAC: tres roles y permisos granulares** | Administrador / Operador / Consultor con matriz de permisos (finanzas sensibles, precios, márgenes, exportación, etc.) y aplicación en navegación y APIs. | 10–14 | 200–280 |
| 5 | **Modelo ampliado de materiales** | Stock mínimo, categorías, unidades, precios de compra/venta en ARS y USD, márgenes; integración con permisos de “datos sensibles”. | 8–10 | 160–200 |
| 6 | **Página de configuración y feature flags** | Ajustes en UI (toggles locales para alertas/comportamiento). Relacionado conceptualmente con exclusiones de *notificaciones automatizadas* (no es el mismo módulo, pero amplía alcance de “settings”). | 4–6 | 80–120 |
| 7 | **Observabilidad Vercel** | Analytics y Speed Insights integrados en la aplicación. | 1–2 | 20–40 |
| 8 | **API de arranque (`/api/auth/setup`)** | Creación del primer usuario administrador en base vacía; flujo de despliegue inicial. | 2–3 | 40–60 |
| 9 | **Cancelación trazable de boletas** | Estado cancelada con motivo y metadatos de auditoría (vs. mera eliminación o “baja” simple). | 4–6 | 80–120 |
| 10 | **Mejoras transversales de producto** | Tema claro/oscuro, toasts, estados de error/conexión, boundaries, pulido UX en listados (p. ej. virtualización donde aplica). Paquete acotado para no duplicar horas con ítems 1–2. | 6–8 | 120–160 |

**Suma directa (punto medio del rango):** ~84 h → ~1.680 USD a 20 USD/h.

---

## 3. Ítems no incluidos como “extra” en esta tabla

- Autenticación Supabase, recuperación de contraseña, invitación de usuarios: coherentes con “Autenticación” y ABM de usuarios de la propuesta.
- Exportación CSV/Excel/PDF de reportes: explícita en V1.
- Caja bi-monetaria, boletas, clientes, comisiones, stock por boletas, reportes tabulares base: dentro de §3.1.

---

## 4. Uso sugerido del anexo

- **Transparencia con el cliente:** dejar constancia de valor no facturado en el precio fijo V1.
- **Futuros cambios:** usar la columna de horas como base de cotización *time & materials* o de un addendum.
- **Revisión legal/comercial:** validar con el contrato firmado si algún ítem debiera reclasificarse (p. ej. si “modificación de boletas” incluía explícitamente anulación con auditoría).

---

*Documento generado para uso interno y comercial del desarrollador. Ajustar cifras tras revisión conjunta con quien llevó la implementación.*
