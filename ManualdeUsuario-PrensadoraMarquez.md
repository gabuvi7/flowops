### **Manual de usuario** {#manual-de-usuario}

**Proyecto:** Sistema de Control de Caja y Gestión de Inventario

**Cliente:** Prensadora Marquez

**Desarrollador:** GU Solutions

**Fecha:** 03 de abril de 2026

**Versión**: 1.0

#

[Manual de usuario 1](#manual-de-usuario)

[**1\. INTRODUCCIÓN 4**](#1.-introducción)

[Que puede hacer con este sistema 4](#que-puede-hacer-con-este-sistema)

[Roles de Usuario 4](#roles-de-usuario)

[**2\. ACCESO AL SISTEMA 4**](#2.-acceso-al-sistema)

[Iniciar Sesión 4](#iniciar-sesión)

[Primera Vez (Invitación) 4](<#primera-vez-(invitación)>)

[Recuperar Contraseña 5](#recuperar-contraseña)

[**3\. NAVEGACIÓN GENERAL 5**](#3.-navegación-general)

[Barra Lateral (Menú Principal) 5](<#barra-lateral-(menú-principal)>)

[Encabezado 5](#encabezado)

[Notificaciones 5](#notificaciones)

[**4\. DASHBOARD (PANTALLA PRINCIPAL) 6**](<#4.-dashboard-(pantalla-principal)>)

[Tarjetas de Resumen 6](#tarjetas-de-resumen)

[Alertas de Stock Bajo 6](#alertas-de-stock-bajo)

[Transacciones Recientes 6](#transacciones-recientes)

[Resumen del Dia 6](#resumen-del-dia)

[**5\. GESTIÓN DE BOLETAS 7**](#5.-gestión-de-boletas)

[Tipos de Boleta 7](#tipos-de-boleta)

[Crear una Boleta 7](#crear-una-boleta)

[Comisiones (solo boletas de egreso con cliente especial) 7](<#comisiones-(solo-boletas-de-egreso-con-cliente-especial)>)

[Crear Nuevo Cliente desde la Boleta 7](#crear-nuevo-cliente-desde-la-boleta)

[Número de Boleta 8](#número-de-boleta)

[Tarjetas de Resumen 8](#tarjetas-de-resumen-1)

[Filtros 8](#filtros)

[Acciones sobre una Boleta 8](#acciones-sobre-una-boleta)

[Editar una Boleta Pendiente 8](#editar-una-boleta-pendiente)

[Marcar como Pagada 8](#marcar-como-pagada)

[Cancelar una Boleta 9](#cancelar-una-boleta)

[**6\. GESTION DE CLIENTES 9**](#6.-gestion-de-clientes)

[Crear un Cliente 9](#crear-un-cliente)

[Tipos de Cliente 10](#tipos-de-cliente)

[Clientes Especiales y Comisiones 10](#clientes-especiales-y-comisiones)

[Tarjetas de Resumen 10](#tarjetas-de-resumen-2)

[Filtros 10](#filtros-1)

[Acciones sobre un Cliente 10](#acciones-sobre-un-cliente)

[**7\. CUENTA CORRIENTE DE CLIENTES 10**](#7.-cuenta-corriente-de-clientes)

[Vista General 10](#vista-general)

[Tipos de Movimiento 11](#tipos-de-movimiento)

[Registrar un Pago 11](#registrar-un-pago)

[Boletas Pendientes 11](#boletas-pendientes)

[Crédito Automático 11](#crédito-automático)

[**8\. GESTIÓN DE MATERIALES E INVENTARIO 11**](#8.-gestión-de-materiales-e-inventario)

[Crear un Material 11](#crear-un-material)

[Control de Stock 12](#control-de-stock)

[Indicadores de Stock 12](#indicadores-de-stock)

[Ajustar Stock Manualmente 12](#ajustar-stock-manualmente)

[Tarjetas de Resumen 12](#tarjetas-de-resumen-3)

[Filtros 12](#filtros-2)

[Acciones sobre un Material 12](#acciones-sobre-un-material)

[**9\. CAJA (MOVIMIENTOS DE DINERO) 13**](<#9.-caja-(movimientos-de-dinero)>)

[Tarjetas de Resumen 13](#tarjetas-de-resumen-4)

[Registrar un Movimiento Manual 13](#registrar-un-movimiento-manual)

[Movimientos Automáticos 13](#movimientos-automáticos)

[Lista de Movimientos 13](#lista-de-movimientos)

[Filtros 14](#filtros-3)

[**10\. REPORTES Y EXPORTACIÓN 14**](#10.-reportes-y-exportación)

[10.1 Movimientos 14](#10.1-movimientos)

[10.2 Materiales 14](#10.2-materiales)

[10.3 Clientes 14](#10.3-clientes)

[10.4 Categorías 14](#10.4-categorías)

[Filtros Generales de Reportes 15](#filtros-generales-de-reportes)

[Exportar Datos 15](#exportar-datos)

[**11\. GESTION DE USUARIOS 15**](#11.-gestion-de-usuarios)

[Invitar un Nuevo Usuario 15](#invitar-un-nuevo-usuario)

[Editar un Usuario 15](#editar-un-usuario)

[Desactivar / Reactivar un Usuario 15](#desactivar-/-reactivar-un-usuario)

[Tarjetas de Resumen 16](#tarjetas-de-resumen-5)

[**12\. CONFIGURACIÓN 16**](#12.-configuración)

[Opciones disponibles 16](#opciones-disponibles)

[**13\. FUNCIONALIDADES TRANSVERSALES 16**](#13.-funcionalidades-transversales)

[Tema Claro / Oscuro 16](#tema-claro-/-oscuro)

[Paginación 16](#paginación)

[Confirmaciones de Acciones Destructivas 16](#confirmaciones-de-acciones-destructivas)

[Validación de Formularios 16](#validación-de-formularios)

[Permisos por Rol 16](#permisos-por-rol)

[**14\. PREGUNTAS FRECUENTES 17**](#14.-preguntas-frecuentes)

## 1\. INTRODUCCIÓN {#1.-introducción}

Prensadora Marquez es un sistema de gestión integral para el manejo de operaciones de compra y venta de materiales. Permite controlar boletas, inventario, caja bi-monetaria (pesos y dólares), clientes con cuenta corriente, comisiones y reportes.

### Que puede hacer con este sistema {#que-puede-hacer-con-este-sistema}

- Registrar compras (boletas de ingreso) y ventas (boletas de egreso)
- Controlar el stock de materiales automáticamente
- Gestionar caja en pesos argentinos (ARS) y dólares (USD) por separado
- Administrar clientes con cuenta corriente y sistema de crédito (utilizando saldo a favor del cliente)
- Calcular comisiones para clientes especiales
- Generar reportes y exportar a CSV, Excel o PDF
- Gestionar usuarios con diferentes niveles de acceso

### Roles de Usuario {#roles-de-usuario}

El sistema tiene tres roles con distintos niveles de acceso:  
**Administrador** — Acceso completo a todas las funciones del sistema, incluyendo gestión de usuarios y configuración.  
**Operador** — Operaciones del día a día: boletas, clientes, materiales, caja y reportes. No puede gestionar usuarios ni configuración.  
**Consultor** — Solo lectura. Puede consultar boletas, clientes, materiales y reportes, pero no puede crear ni modificar datos. No ve información financiera sensible.

---

## 2\. ACCESO AL SISTEMA {#2.-acceso-al-sistema}

### Iniciar Sesión {#iniciar-sesión}

1. Abra el navegador e ingrese la URL del sistema. ()
2. Escriba su email y contraseña.
3. Haga clic en "Iniciar Sesión".

Si las credenciales son correctas, será redirigido al Dashboard.

### Primera Vez (Invitación) {#primera-vez-(invitación)}

Si recibió una invitación por email:

1. Haga clic en el enlace de la invitación.
2. Se abrirá la página de "Aceptar Invitación".
3. Ingrese y confirme su nueva contraseña.
4. Haga clic en "Crear Cuenta".
5. Será redirigido al Dashboard.

### Recuperar Contraseña {#recuperar-contraseña}

1. En la pantalla de login, haga clic en "Olvidaste tu contraseña?".
2. Ingrese su email.
3. Recibirá un correo con un enlace para restablecer la contraseña.
4. Siga el enlace e ingrese su nueva contraseña.

---

## 3\. NAVEGACIÓN GENERAL {#3.-navegación-general}

### Barra Lateral (Menú Principal) {#barra-lateral-(menú-principal)}

La barra lateral izquierda contiene el menú principal. Los ítems visibles dependen de su rol:

| Menú          | Administrador | Operador | Consultor    |
| :------------ | :------------ | :------- | :----------- |
| Dashboard     | Si            | Si       | Si           |
| Usuarios      | Si            | No       | No           |
| Clientes      | Si            | Si       | Si (lectura) |
| Materiales    | Si            | Si       | Si (lectura) |
| Boletas       | Si            | Si       | Si (lectura) |
| Cajas         | Si            | Si       | No           |
| Reportes      | Si            | Si       | Si (lectura) |
| Configuración | Si            | No       | No           |

### Encabezado {#encabezado}

En la parte superior de cada página se muestra:

- Título de la sección actual
- Botón de tema (sol/luna) para alternar entre modo claro y oscuro
- Estado del sistema ("Sistema Activo")
- Rol del usuario actual

### Notificaciones {#notificaciones}

Las acciones exitosas y los errores se muestran como notificaciones flotantes en la esquina de la pantalla. Desaparecen automáticamente luego de unos segundos.

---

## 4\. DASHBOARD (PANTALLA PRINCIPAL) {#4.-dashboard-(pantalla-principal)}

El Dashboard es la pantalla principal al ingresar. Muestra un resumen en tiempo real del estado del negocio.

### Tarjetas de Resumen {#tarjetas-de-resumen}

- Caja ARS: Saldo actual en pesos argentinos (visible para Administradores y Operadores).
- Caja USD: Saldo actual en dólares (visible para Administradores y Operadores).
- Materiales en Stock: Cantidad total de materiales activos. Si hay materiales con stock bajo, se muestra un aviso.
- Clientes Activos: Cantidad de clientes activos en el sistema.

### Alertas de Stock Bajo {#alertas-de-stock-bajo}

Si hay materiales cuyo stock actual está por debajo del mínimo configurado, se muestra una lista de alertas con:

- Nombre del material
- Stock actual vs. stock mínimo
- Barra de severidad (crítico, bajo, medio)
- Link para ir al modulo de Materiales

### Transacciones Recientes {#transacciones-recientes}

Muestra las últimas boletas creadas con:

- Tipo (Compra o Venta)
- Material principal (o cantidad de materiales si son varios)
- Cliente asociado
- Monto
- Estado (Pendiente, Pagada, Cancelada)

Haciendo clic en una transacción se abre un detalle completo.

### Resumen del Dia {#resumen-del-dia}

- Cantidad de boletas creadas hoy
- Totales de ventas del dia (ARS y USD)
- Totales de compras del dia (ARS y USD)
- Balance neto

Nota para Consultores: Verán un aviso indicando que tienen acceso de solo lectura y que la información financiera no está disponible para su rol.

---

## 5\. GESTIÓN DE BOLETAS {#5.-gestión-de-boletas}

Acceda desde el menú "Boletas".

### Tipos de Boleta {#tipos-de-boleta}

Ingreso (Compra) — Compra de materiales a un proveedor. Aumenta el stock. Genera egreso de caja al pagar.  
Egreso (Venta) — Venta de materiales a un cliente. Disminuye el stock. Genera ingreso de caja al pagar.

### Crear una Boleta {#crear-una-boleta}

1. Haga clic en "Nueva Boleta de Ingreso" o "Nueva Boleta de Egreso".
2. Se abre un formulario en un diálogo.

Datos de la Boleta:

- Moneda: ARS to USD
- Cliente (opcional): Seleccione un cliente existente o marque "Nuevo cliente" para crear uno directamente
- Notas: Observaciones opcionales (máximo 500 caracteres)
- Estado inicial: Pendiente o Pagada

Agregar Items (Materiales):

1. Seleccione un Material del listado.
2. Ingrese la Cantidad.
3. Ingrese el Precio Unitario.
4. Opcionalmente, ingrese un Descuento por ítem (porcentaje, 0-100%).
5. El Subtotal de la línea se calcula automáticamente.
6. Para agregar más ítems, haga clic en "Agregar Item".
7. Para eliminar un ítem, haga clic en el icono de papelera.

El total de la boleta se calcula automáticamente como la suma de todos los subtotales.

### Comisiones (solo boletas de egreso con cliente especial) {#comisiones-(solo-boletas-de-egreso-con-cliente-especial)}

Si el cliente seleccionado es un cliente especial con porcentaje de comision configurado, el formulario mostrara automaticamente:

- El porcentaje de comisión
- El monto de comisión calculado
- El nombre del comisionista

La comisión se registra automáticamente en caja cuando la boleta se marca como pagada.

### Crear Nuevo Cliente desde la Boleta {#crear-nuevo-cliente-desde-la-boleta}

Si necesita agregar un cliente nuevo sin salir del formulario:

1. Marque la casilla "Nuevo cliente".
2. Complete los campos: razón social, tipo y número de documento, teléfono, email.
3. Marque "Cliente especial" si corresponde e ingrese el porcentaje de comisión.
4. El cliente se creará junto con la boleta.

### Número de Boleta {#número-de-boleta}

Se genera automáticamente:

- Ingreso: 8 dígitos, secuencia desde 00004148
- Egreso: 6 dígitos, secuencia desde 001628

### Tarjetas de Resumen {#tarjetas-de-resumen-1}

En la parte superior de la pantalla se muestran estadísticas:

- Total de boletas
- Boletas pendientes
- Boletas pagadas
- Totales por moneda (ARS/USD)
- Comisiones totales

### Filtros {#filtros}

Puede filtrar boletas por:

- Tipo: Ingreso / Egreso
- Estado: Pendiente / Pagada / Cancelada
- Moneda: ARS / USD
- Cliente: Búsqueda por nombre
- Rango de fechas: Desde / Hasta
- Número de boleta: Búsqueda parcial

### Acciones sobre una Boleta {#acciones-sobre-una-boleta}

Editar (icono lápiz) — Disponible cuando el estado es Pendiente. Requiere permiso de edición.  
Marcar como Pagada — Disponible cuando el estado es Pendiente. Requiere permiso de edición.  
Cancelar — Disponible cuando el estado es Pendiente o Pagada. Requiere permiso de edición.

### Editar una Boleta Pendiente {#editar-una-boleta-pendiente}

1. Haga clic en el icono de lápiz en la fila de la boleta.
2. Se abre el formulario con los datos actuales cargados.
3. Puede modificar: ítems (materiales, cantidades, precios, descuentos), cliente, notas, moneda.
4. No se puede cambiar: el tipo (ingreso/egreso) ni el número de boleta.
5. Al guardar, el sistema revierte automáticamente el stock y los movimientos de cuenta corriente anteriores, y aplica los nuevos.

### Marcar como Pagada {#marcar-como-pagada}

1. Haga clic en "Marcar Pagada" (icono de check).
2. Se registra la fecha de pago.
3. Efectos automáticos:
   - Se crea un movimiento de caja por el monto total.
   - Se actualiza la cuenta corriente del cliente (si aplica).
   - Se calcula y registra la comisión (si aplica).

### Cancelar una Boleta {#cancelar-una-boleta}

1. Haga clic en "Cancelar" (icono X).
2. Se abre un diálogo solicitando el motivo de cancelación (mínimo 10 caracteres, máximo 500).
3. Confirme la cancelación.
4. Efectos automáticos:
   - Se revierte el stock de los materiales.
   - Si estaba pagada, se revierte el movimiento de caja.
   - Si había comisión, se revierte el movimiento de comisión.

---

## 6\. GESTION DE CLIENTES {#6.-gestion-de-clientes}

Acceda desde el menú "Clientes".

### Crear un Cliente {#crear-un-cliente}

1. Haga clic en "Nuevo Cliente".
2. Complete el formulario:

| Campo                   | Descripción                                    | Obligatorio           |
| :---------------------- | :--------------------------------------------- | :-------------------- |
| Tipo de persona         | Persona Física o Persona Jurídica              | Si                    |
| Nombre y Apellido       | Para persona fisica                            | Si (persona fisica)   |
| Razón Social            | Para persona jurídica                          | Si (persona jurídica) |
| Tipo de Documento       | DNI o CUIT                                     | No                    |
| Número de Documento     | 8 dígitos (DNI) o formato XX-XXXXXXXX-X (CUIT) | No                    |
| Teléfono                | Numero de contacto                             | No                    |
| Email                   | Correo electrónico                             | No                    |
| Dirección               | Dirección postal                               | No                    |
| Cliente Especial        | Activa el sistema de comisiones                | No                    |
| Porcentaje de Comisión  | 0-100% (solo si es cliente especial)           | Si (si es especial)   |
| Nombre del Comisionista | Persona que recibe la comisión                 | No                    |

3. Haga clic en "Guardar".

### Tipos de Cliente {#tipos-de-cliente}

Particular — Cliente ocasional sin cuenta corriente.  
Persona Física — Persona individual con cuenta corriente.  
Persona Jurídica (Empresa) — Empresa con razón social y CUIT, con cuenta corriente.

### Clientes Especiales y Comisiones {#clientes-especiales-y-comisiones}

Un cliente especial es aquel que tiene un intermediario (comisionista) al que se le paga un porcentaje de cada venta. Para configurarlo:

1. Marque la casilla "Cliente Especial".
2. Ingrese el porcentaje de comisión (ej: 5 para 5%).
3. Opcionalmente ingrese el nombre del comisionista.

La comisión se calcula y registra automáticamente en caja al pagar una boleta de egreso (venta) asociada a ese cliente.

### Tarjetas de Resumen {#tarjetas-de-resumen-2}

- Total de clientes
- Clientes especiales
- Balance total de cuentas corrientes

### Filtros {#filtros-1}

- Tipo: Particular / Persona Física / Persona Jurídica
- Cliente Especial: Si / No
- Estado: Activo / Inactivo
- Búsqueda: Por nombre, razón social o documento

### Acciones sobre un Cliente {#acciones-sobre-un-cliente}

Ver Cuenta Corriente — Abre la página de cuenta corriente del cliente.  
Editar — Modifica los datos del cliente.  
Eliminar (Desactivar) — Desactiva el cliente. No se borra de la base de datos. Solicita confirmación.  
Reactivar — Vuelve a activar un cliente desactivado.

---

## 7\. CUENTA CORRIENTE DE CLIENTES {#7.-cuenta-corriente-de-clientes}

Acceda haciendo clic en "Ver Cuenta Corriente" desde la lista de clientes.

### Vista General {#vista-general}

La página de cuenta corriente muestra:

- Información del cliente: Nombre, tipo, documento, contacto
- Saldos: Balance actual en ARS y USD
- Lista de movimientos: Todos los débitos y créditos del cliente

### Tipos de Movimiento {#tipos-de-movimiento}

Debito — Cargo al cliente (ej: venta a crédito).  
Crédito — Abono del cliente (ej: pago recibido).

### Registrar un Pago {#registrar-un-pago}

1. Haga clic en "Registrar Pago".
2. Seleccione la moneda (ARS to USD).
3. Ingrese el monto del pago.
4. Ingrese una descripción (mínimo 5 caracteres).
5. Opcionalmente agregue notas.
6. Haga clic en "Confirmar Pago".

El balance del cliente se actualiza automáticamente.

### Boletas Pendientes {#boletas-pendientes}

La sección de boletas pendientes muestra las boletas asociadas al cliente que aún no han sido pagadas. Puede hacer clic en una boleta para ver su detalle completo.

### Crédito Automático {#crédito-automático}

## Si un cliente tiene saldo a favor (balance positivo), el sistema puede aplicar automáticamente ese crédito al crear nuevas boletas de egreso para ese cliente.

## 8\. GESTIÓN DE MATERIALES E INVENTARIO {#8.-gestión-de-materiales-e-inventario}

Acceda desde el menú "Materiales".

### Crear un Material {#crear-un-material}

1. Haga clic en "Nuevo Material".
2. Complete el formulario:

| Campo             | Descripción                          | Obligatorio                  |
| :---------------- | :----------------------------------- | :--------------------------- |
| Nombre            | Nombre del material                  | Si                           |
| Categoría         | Tipo o familia de material           | Si                           |
| Unidad de Medida  | kg, ton, unidad, metro               | Si                           |
| Stock Actual      | Cantidad disponible actual           | Si (minimo 0\)               |
| Stock Mínimo      | Umbral para alerta de stock bajo     | Si (minimo 0\)               |
| Precio Compra ARS | Precio promedio de compra en pesos   | Al menos un precio de compra |
| Precio Compra USD | Precio promedio de compra en dólares | Al menos un precio de compra |
| Precio Venta ARS  | Precio de venta en pesos             | Al menos un precio de venta  |
| Precio Venta USD  | Precio de venta en dólares           | Al menos un precio de venta  |

3. Haga clic en "Guardar".

### Control de Stock {#control-de-stock}

El stock se actualiza automáticamente al crear, editar o cancelar boletas:

- Boleta de ingreso (compra): Suma al stock
- Boleta de egreso (venta): Resta del stock
- Cancelación: Revierte el efecto original
- Edición de boleta pendiente: Revierte el stock anterior y aplica el nuevo

### Indicadores de Stock {#indicadores-de-stock}

Normal (Verde) — Stock por encima del stock mínimo.  
Medio (Amarillo) — Stock cercano al minimo.  
Bajo (Rojo) — Stock igual o por debajo del stock mínimo.

### Ajustar Stock Manualmente {#ajustar-stock-manualmente}

Si necesita corregir el stock de un material sin crear una boleta:

1. Haga clic en "Ajustar" en la fila del material.
2. Ingrese el nuevo valor de stock.
3. Confirme el ajuste.

### Tarjetas de Resumen {#tarjetas-de-resumen-3}

- Total de materiales
- Materiales con stock bajo
- Valor total del inventario

### Filtros {#filtros-2}

- Categoría: Filtra por familia de material
- Unidad: kg / ton / unidad / metro
- Stock bajo: Muestra solo materiales con stock por debajo del mínimo
- Búsqueda: Por nombre de material

### Acciones sobre un Material {#acciones-sobre-un-material}

Ajustar Stock — Modifica el stock manualmente.  
Editar — Modifica los datos del material.  
Eliminar — Desactiva el material (no se borra).

---

## 9\. CAJA (MOVIMIENTOS DE DINERO) {#9.-caja-(movimientos-de-dinero)}

Acceda desde el menú "Cajas".  
La caja registra todos los movimientos de dinero del negocio, separados por moneda (ARS y USD).

### Tarjetas de Resumen {#tarjetas-de-resumen-4}

- Saldo ARS: Balance actual en pesos
- Saldo USD: Balance actual en dólares
- Total Ingresos: Suma de todos los ingresos del periodo filtrado
- Total Egresos: Suma de todos los egresos del periodo filtrado

### Registrar un Movimiento Manual {#registrar-un-movimiento-manual}

No todos los movimientos se generan desde boletas. Puede crear movimientos manuales para gastos operativos, servicios, etc.

1. Haga clic en "Nuevo Movimiento".
2. Complete el formulario:

| Campo       | Descripción                                                                                     | Obligatorio |
| :---------- | :---------------------------------------------------------------------------------------------- | :---------- |
| Tipo        | Ingreso o Egreso                                                                                | Si          |
| Moneda      | ARS to USD                                                                                      | Si          |
| Monto       | Cantidad (positiva, máximo 2 decimales)                                                         | Si          |
| Categoría   | Venta Material, Compra Material, Gastos Operativos, Servicios, Transferencia, Comisiones, Otros | Si          |
| Descripción | Detalle del movimiento (minimo 5, maximo 500 caracteres)                                        | Si          |

3. Haga clic en "Guardar".

### Movimientos Automáticos {#movimientos-automáticos}

Los siguientes movimientos se generan automáticamente:

- Al pagar una boleta de ingreso: Egreso de caja (se paga al proveedor).
- Al pagar una boleta de egreso: Ingreso de caja (se cobra al cliente).
- Comisiones: Egreso de caja al pagar boletas de egreso con cliente especial.
- Cancelación de boleta pagada: Movimiento inverso de reversión.

### Lista de Movimientos {#lista-de-movimientos}

La tabla muestra:

- Fecha y hora
- Tipo (Ingreso / Egreso)
- Descripción
- Categoría
- Monto con indicador de moneda
- Balance acumulado por moneda

La tabla está paginada y muestra hasta 1000 movimientos.

### Filtros {#filtros-3}

- Tipo: Ingreso / Egreso
- Moneda: ARS / USD
- Categoría: Selección de categorías predefinidas
- Rango de fechas: Desde / Hasta

---

## 10\. REPORTES Y EXPORTACIÓN {#10.-reportes-y-exportación}

Acceda desde el menú "Reportes".  
El módulo de reportes tiene 4 pestañas:

### 10.1 Movimientos {#10.1-movimientos}

Muestra un resumen de movimientos de caja y boletas filtrados por rango de fechas.  
Datos disponibles:

- Total de transacciones
- Ingresos y egresos por dia
- Distribución por categoría

### 10.2 Materiales {#10.2-materiales}

Muestra el estado del inventario de materiales.  
Datos disponibles:

- Nombre, stock actual, stock mínimo
- Precios de compra y venta en la moneda seleccionada
- Ordenamiento por mayor o menor stock

### 10.3 Clientes {#10.3-clientes}

Muestra información consolidada por cliente.  
Datos disponibles:

- Nombre del cliente
- Cantidad de transacciones
- Total facturado en ARS y USD
- Saldo de cuenta corriente en ARS y USD
- Ordenamiento por transacciones, monto facturado o saldo

### 10.4 Categorías {#10.4-categorías}

Muestra la distribución de movimientos por categoría.  
Datos disponibles:

- Porcentaje del total por categoría
- Montos por categoría

### Filtros Generales de Reportes {#filtros-generales-de-reportes}

- Rango de fechas: Personalizable (desde / hasta)
- Moneda: ARS / USD (para vistas de materiales)

### Exportar Datos {#exportar-datos}

Cada pestaña de reportes tiene botones de exportación:  
CSV — Archivo de texto separado por comas, compatible con cualquier programa.  
Excel — Formato CSV optimizado para Microsoft Excel (con codificación especial para acentos).  
PDF — Documento formateado con encabezado, tabla de datos y paginación.  
Para exportar:

1. Aplique los filtros deseados.
2. Haga clic en "CSV", "Excel" o "PDF".
3. El archivo se descargara automáticamente.

Los PDFs incluyen:

- Encabezado con título y fecha
- Tabla con los datos del reporte
- Pie de página con "Prensadora Márquez \- Página X de Y"

---

## 11\. GESTION DE USUARIOS {#11.-gestion-de-usuarios}

Acceda desde el menú "Usuarios". Solo disponible para Administradores.

### Invitar un Nuevo Usuario {#invitar-un-nuevo-usuario}

1. Haga clic en "Nuevo Usuario".
2. Complete el formulario:

| Campo           | Descripción                         | Obligatorio |
| :-------------- | :---------------------------------- | :---------- |
| Nombre Completo | Nombre y apellido del usuario       | Si          |
| Email           | Correo electrónico (será su login)  | Si          |
| Rol             | Administrador, Operador o Consultor | Si          |

3. Haga clic en "Crear Usuario".
4. El usuario recibirá un email de invitación con un enlace para configurar su contraseña.

### Editar un Usuario {#editar-un-usuario}

1. Haga clic en "Editar" en la fila del usuario.
2. Puede modificar: nombre, email, rol y estado (activo/inactivo).
3. Haga clic en "Guardar".

### Desactivar / Reactivar un Usuario {#desactivar-/-reactivar-un-usuario}

Desactivar — El usuario no podrá iniciar sesión. Sus datos se conservan.  
Reactivar — El usuario vuelve a tener acceso.  
Ambas acciones solicitan confirmación mediante un diálogo.

### Tarjetas de Resumen {#tarjetas-de-resumen-5}

- Total de usuarios
- Usuarios activos
- Distribución por rol

---

## 12\. CONFIGURACIÓN {#12.-configuración}

Acceda desde el menú "Configuración". Solo disponible para Administradores.

### Opciones disponibles {#opciones-disponibles}

## Alertas de Dashboard — Activa o desactiva las alertas de stock bajo en el Dashboard mediante un interruptor.

## 13\. FUNCIONALIDADES TRANSVERSALES {#13.-funcionalidades-transversales}

### Tema Claro / Oscuro {#tema-claro-/-oscuro}

Haga clic en el icono de sol o luna en el encabezado para alternar entre el modo claro y el modo oscuro. La preferencia se recuerda entre sesiones.

### Paginación {#paginación}

Las tablas con muchos registros (caja, usuarios, reportes de clientes) incluyen controles de paginación en la parte inferior con navegación por páginas e indicador de página actual.

### Confirmaciones de Acciones Destructivas {#confirmaciones-de-acciones-destructivas}

Antes de eliminar, cancelar o desactivar cualquier registro, el sistema muestra un diálogo de confirmación. Para cancelar boletas se solicita adicionalmente un motivo obligatorio.

### Validación de Formularios {#validación-de-formularios}

Todos los formularios validan los datos antes de enviarlos:

- Los campos obligatorios se marcan con indicadores visuales.
- Los errores se muestran debajo de cada campo.
- El botón de guardar se habilita solo cuando el formulario es válido.

### Permisos por Rol {#permisos-por-rol}

## Los botones, columnas y secciones que no corresponden a su rol se ocultan automáticamente. No se trata de un error: el sistema muestra solo lo que usted tiene permiso de ver y hacer.

## 14\. PREGUNTAS FRECUENTES {#14.-preguntas-frecuentes}

1. **No veo el menú de Cajas / Usuarios / Configuración:** Su rol no tiene permisos para acceder a esas secciones. Contacte a un Administrador si necesita acceso.
2. **No puedo editar una boleta:** Solo se pueden editar boletas en estado Pendiente. Las boletas pagadas o canceladas no son editables.
3. **Quiero cambiar el tipo de una boleta (ingreso por egreso):** No es posible cambiar el tipo de una boleta una vez creada. Debe cancelar la boleta actual y crear una nueva del tipo correcto.
4. **El stock de un material es incorrecto:** Puede ajustar el stock manualmente desde el módulo de Materiales usando el botón "Ajustar". El stock se actualiza sin necesidad de crear una boleta.
5. **Un cliente tiene saldo a favor, ¿cómo lo uso?:** El sistema aplica automáticamente el crédito a favor del cliente al crear nuevas boletas de egreso (venta) asociadas a ese cliente.
6. **¿Cómo veo las comisiones pagadas?:** Las comisiones se muestran de varias formas:
   1. En la lista de boletas: una etiqueta "Com." indica que la boleta genera comisión.
   2. En las estadísticas de boletas: se muestran los totales de comisiones.
   3. En la caja: los movimientos de comisión aparecen con la categoría "Comisiones".
7. **Cómo exportar un reporte a PDF?**

- Vaya a "Reportes".
- Seleccione la pestaña deseada (Movimientos, Materiales, Clientes o Categorías).
- Aplique los filtros que necesite.
- Haga clic en el botón "PDF".
- El archivo se descarga automáticamente.

8. **No puedo crear usuarios** Solo los Administradores pueden crear usuarios. Si necesita agregar un usuario, contacte a un Administrador.
9. **El sistema muestra "Solo lectura"** Usted tiene rol de Consultor. Este rol permite consultar información pero no crear ni modificar datos.

---

Prensadora Marquez — Sistema de Gestión Integral Versión 1.0 — Abril 2026
