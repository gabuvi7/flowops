# Manual de Usuario - Prensadora Marquez

**Version**: 1.0
**Fecha**: 3 de Abril de 2026
**Audiencia**: Usuarios operadores del sistema (Administradores, Operadores, Consultores)

---

## Tabla de Contenidos

1. [Introduccion](#1-introduccion)
2. [Acceso al Sistema](#2-acceso-al-sistema)
3. [Navegacion General](#3-navegacion-general)
4. [Dashboard](#4-dashboard)
5. [Gestion de Boletas](#5-gestion-de-boletas)
6. [Gestion de Clientes](#6-gestion-de-clientes)
7. [Cuenta Corriente de Clientes](#7-cuenta-corriente-de-clientes)
8. [Gestion de Materiales e Inventario](#8-gestion-de-materiales-e-inventario)
9. [Caja (Movimientos de Dinero)](#9-caja-movimientos-de-dinero)
10. [Reportes y Exportacion](#10-reportes-y-exportacion)
11. [Gestion de Usuarios](#11-gestion-de-usuarios)
12. [Configuracion](#12-configuracion)
13. [Funcionalidades Transversales](#13-funcionalidades-transversales)
14. [Preguntas Frecuentes](#14-preguntas-frecuentes)

---

## 1. Introduccion

Prensadora Marquez es un sistema de gestion integral para el manejo de operaciones de compra y venta de materiales. Permite controlar boletas, inventario, caja bi-monetaria (pesos y dolares), clientes con cuenta corriente, comisiones y reportes.

### Que puede hacer con este sistema

- Registrar compras (boletas de ingreso) y ventas (boletas de egreso)
- Controlar el stock de materiales automaticamente
- Gestionar caja en pesos argentinos (ARS) y dolares (USD) por separado
- Administrar clientes con cuenta corriente y sistema de credito
- Calcular comisiones para clientes especiales
- Generar reportes y exportar a CSV, Excel o PDF
- Gestionar usuarios con diferentes niveles de acceso

### Roles de Usuario

| Rol | Descripcion |
| --- | --- |
| **Administrador** | Acceso completo a todas las funciones del sistema |
| **Operador** | Operaciones del dia a dia (boletas, clientes, materiales, caja). No puede gestionar usuarios ni configuracion |
| **Consultor** | Solo lectura. Puede consultar boletas, clientes, materiales y reportes, pero no puede crear ni modificar datos. No ve informacion financiera sensible |

---

## 2. Acceso al Sistema

### Iniciar Sesion

1. Abra el navegador e ingrese la URL del sistema
2. Escriba su **email** y **contrasena**
3. Haga clic en **Iniciar Sesion**

Si las credenciales son correctas, sera redirigido al Dashboard.

### Primera Vez (Invitacion)

Si recibio una invitacion por email:

1. Haga clic en el enlace de la invitacion
2. Se abrira la pagina de **Aceptar Invitacion**
3. Ingrese y confirme su nueva contrasena
4. Haga clic en **Crear Cuenta**
5. Sera redirigido al Dashboard

### Recuperar Contrasena

1. En la pantalla de login, haga clic en **Olvidaste tu contrasena?**
2. Ingrese su email
3. Recibira un correo con un enlace para restablecer la contrasena
4. Siga el enlace e ingrese su nueva contrasena

---

## 3. Navegacion General

### Barra Lateral (Sidebar)

La barra lateral izquierda contiene el menu principal. Los items visibles dependen de su rol:

| Menu | Ruta | Administrador | Operador | Consultor |
| --- | --- | --- | --- | --- |
| Dashboard | `/dashboard` | Si | Si | Si |
| Usuarios | `/users` | Si | No | No |
| Clientes | `/clients` | Si | Si | Si (lectura) |
| Materiales | `/materials` | Si | Si | Si (lectura) |
| Boletas | `/tickets` | Si | Si | Si (lectura) |
| Cajas | `/cash` | Si | Si | No |
| Reportes | `/reports` | Si | Si | Si (lectura) |
| Configuracion | `/settings` | Si | No | No |

### Encabezado

En la parte superior de cada pagina se muestra:

- **Titulo de la seccion** actual
- **Boton de tema** (sol/luna) para alternar entre modo claro y oscuro
- **Estado del sistema** ("Sistema Activo")
- **Rol del usuario** actual

### Notificaciones

Las acciones exitosas y los errores se muestran como notificaciones flotantes (toasts) en la esquina de la pantalla. Desaparecen automaticamente luego de unos segundos.

---

## 4. Dashboard

El Dashboard es la pantalla principal al ingresar. Muestra un resumen en tiempo real del estado del negocio.

### Tarjetas de Resumen

- **Caja ARS**: Saldo actual en pesos argentinos (visible para Administradores y Operadores)
- **Caja USD**: Saldo actual en dolares (visible para Administradores y Operadores)
- **Materiales en Stock**: Cantidad total de materiales activos. Si hay materiales con stock bajo, se muestra un aviso
- **Clientes Activos**: Cantidad de clientes activos en el sistema

### Alertas de Stock Bajo

Si hay materiales cuyo stock actual esta por debajo del minimo configurado, se muestra una lista de alertas con:

- Nombre del material
- Stock actual vs. stock minimo
- Barra de severidad (critico, bajo, medio)
- Link para ir al modulo de Materiales

### Transacciones Recientes

Muestra las ultimas boletas creadas con:

- Tipo (Compra o Venta)
- Material principal (o cantidad de materiales si son varios)
- Cliente asociado
- Monto
- Estado (Pendiente, Pagada, Cancelada)

Haciendo clic en una transaccion se abre un detalle completo.

### Resumen del Dia

- Cantidad de boletas creadas hoy
- Totales de ventas del dia (ARS y USD)
- Totales de compras del dia (ARS y USD)
- Balance neto

> **Nota para Consultores**: Veran un aviso indicando que tienen acceso de solo lectura y que la informacion financiera no esta disponible para su rol.

---

## 5. Gestion de Boletas

Acceda desde el menu **Boletas** (`/tickets`).

### Tipos de Boleta

| Tipo | Descripcion | Efecto en Stock | Efecto en Caja |
| --- | --- | --- | --- |
| **Ingreso (Compra)** | Compra de materiales a un proveedor | Aumenta el stock | Genera egreso de caja al pagar |
| **Egreso (Venta)** | Venta de materiales a un cliente | Disminuye el stock | Genera ingreso de caja al pagar |

### Crear una Boleta

1. Haga clic en **Nueva Boleta de Ingreso** o **Nueva Boleta de Egreso**
2. Se abre un formulario en un dialogo

#### Datos de la Boleta

- **Moneda**: ARS o USD
- **Cliente** (opcional): Seleccione un cliente existente o marque "Nuevo cliente" para crear uno inline
- **Notas**: Observaciones opcionales (maximo 500 caracteres)
- **Estado inicial**: Pendiente o Pagada

#### Agregar Items (Materiales)

1. Seleccione un **Material** del listado
2. Ingrese la **Cantidad**
3. Ingrese el **Precio Unitario**
4. Opcionalmente, ingrese un **Descuento** por item (porcentaje, 0-100%)
5. El **Subtotal** de la linea se calcula automaticamente
6. Para agregar mas items, haga clic en **Agregar Item**
7. Para eliminar un item, haga clic en el icono de papelera

El **Total** de la boleta se calcula automaticamente como la suma de todos los subtotales.

#### Comisiones (solo boletas de egreso con cliente especial)

Si el cliente seleccionado es un **cliente especial** con porcentaje de comision configurado, el formulario mostrara automaticamente:

- El porcentaje de comision
- El monto de comision calculado
- El nombre del comisionista

La comision se registra automaticamente en caja cuando la boleta se marca como pagada.

#### Crear Nuevo Cliente desde la Boleta

Si necesita agregar un cliente nuevo sin salir del formulario:

1. Marque la casilla **Nuevo cliente**
2. Complete los campos: razon social, tipo y numero de documento, telefono, email
3. Marque **Cliente especial** si corresponde e ingrese el porcentaje de comision
4. El cliente se creara junto con la boleta

### Numero de Boleta

Se genera automaticamente:

- **Ingreso**: 8 digitos, secuencia desde 00004148
- **Egreso**: 6 digitos, secuencia desde 001628

### Tarjetas de Resumen

En la parte superior de la pantalla se muestran estadisticas:

- Total de boletas
- Boletas pendientes
- Boletas pagadas
- Totales por moneda (ARS/USD)
- Comisiones totales

### Filtros

Puede filtrar boletas por:

- **Tipo**: Ingreso / Egreso
- **Estado**: Pendiente / Pagada / Cancelada
- **Moneda**: ARS / USD
- **Cliente**: Busqueda por nombre
- **Rango de fechas**: Desde / Hasta
- **Numero de boleta**: Busqueda parcial

### Acciones sobre una Boleta

| Accion | Disponible cuando | Permisos |
| --- | --- | --- |
| **Editar** (icono lapiz) | Estado = Pendiente | `update:tickets` |
| **Marcar como Pagada** | Estado = Pendiente | `update:tickets` |
| **Cancelar** | Estado = Pendiente o Pagada | `update:tickets` |

#### Editar una Boleta Pendiente

1. Haga clic en el icono de **lapiz** en la fila de la boleta
2. Se abre el formulario con los datos actuales cargados
3. Puede modificar: items (materiales, cantidades, precios, descuentos), cliente, notas, moneda
4. **No se puede cambiar**: el tipo (ingreso/egreso) ni el numero de boleta
5. Al guardar, el sistema revierte automaticamente el stock y los movimientos de cuenta corriente anteriores, y aplica los nuevos

#### Marcar como Pagada

1. Haga clic en **Marcar Pagada** (icono de check)
2. Se registra la fecha de pago
3. **Efectos automaticos**:
   - Se crea un movimiento de caja por el monto total
   - Se actualiza la cuenta corriente del cliente (si aplica)
   - Se calcula y registra la comision (si aplica)

#### Cancelar una Boleta

1. Haga clic en **Cancelar** (icono X)
2. Se abre un dialogo solicitando el **motivo de cancelacion** (minimo 10 caracteres, maximo 500)
3. Confirme la cancelacion
4. **Efectos automaticos**:
   - Se revierte el stock de los materiales
   - Si estaba pagada, se revierte el movimiento de caja
   - Si habia comision, se revierte el movimiento de comision

---

## 6. Gestion de Clientes

Acceda desde el menu **Clientes** (`/clients`).

### Crear un Cliente

1. Haga clic en **Nuevo Cliente**
2. Complete el formulario:

| Campo | Descripcion | Obligatorio |
| --- | --- | --- |
| Tipo de persona | Persona Fisica o Persona Juridica | Si |
| Nombre y Apellido | Para persona fisica | Si (persona fisica) |
| Razon Social | Para persona juridica | Si (persona juridica) |
| Tipo de Documento | DNI o CUIT | No |
| Numero de Documento | 8 digitos (DNI) o formato XX-XXXXXXXX-X (CUIT) | No |
| Telefono | Numero de contacto | No |
| Email | Correo electronico | No |
| Direccion | Direccion postal | No |
| Cliente Especial | Activa el sistema de comisiones | No |
| Porcentaje de Comision | 0-100% (solo si es cliente especial) | Si (si es especial) |
| Nombre del Comisionista | Persona que recibe la comision | No |

3. Haga clic en **Guardar**

### Tipos de Cliente

- **Particular**: Cliente ocasional sin cuenta corriente
- **Persona Fisica**: Persona individual con cuenta corriente
- **Persona Juridica (Empresa)**: Empresa con razon social y CUIT, con cuenta corriente

### Clientes Especiales y Comisiones

Un cliente especial es aquel que tiene un intermediario (comisionista) al que se le paga un porcentaje de cada venta. Para configurarlo:

1. Marque la casilla **Cliente Especial**
2. Ingrese el **porcentaje de comision** (ej: 5 para 5%)
3. Opcionalmente ingrese el **nombre del comisionista**

La comision se calcula y registra automaticamente en caja al pagar una boleta de egreso (venta) asociada a ese cliente.

### Tarjetas de Resumen

- Total de clientes
- Clientes especiales
- Balance total de cuentas corrientes

### Filtros

- **Tipo**: Particular / Persona Fisica / Persona Juridica
- **Cliente Especial**: Si / No
- **Estado**: Activo / Inactivo
- **Busqueda**: Por nombre, razon social o documento

### Acciones sobre un Cliente

| Accion | Descripcion |
| --- | --- |
| **Ver Cuenta Corriente** | Abre la pagina de cuenta corriente del cliente |
| **Editar** | Modifica los datos del cliente |
| **Eliminar** (Desactivar) | Desactiva el cliente (soft delete). No se borra de la base de datos |
| **Reactivar** | Vuelve a activar un cliente desactivado |

La eliminacion solicita confirmacion mediante un dialogo antes de proceder.

---

## 7. Cuenta Corriente de Clientes

Acceda haciendo clic en **Ver Cuenta Corriente** desde la lista de clientes, o navegando a `/clients/[id]/account`.

### Vista General

La pagina de cuenta corriente muestra:

- **Informacion del cliente**: Nombre, tipo, documento, contacto
- **Saldos**: Balance actual en ARS y USD
- **Lista de movimientos**: Todos los debitos y creditos del cliente

### Tipos de Movimiento

| Tipo | Descripcion |
| --- | --- |
| **Debito** | Cargo al cliente (ej: venta a credito) |
| **Credito** | Abono del cliente (ej: pago recibido) |

### Registrar un Pago

1. Haga clic en **Registrar Pago**
2. Seleccione la **moneda** (ARS o USD)
3. Ingrese el **monto** del pago
4. Ingrese una **descripcion** (minimo 5 caracteres)
5. Opcionalmente agregue **notas**
6. Haga clic en **Confirmar Pago**

El balance del cliente se actualiza automaticamente.

### Boletas Pendientes

La seccion de boletas pendientes muestra las boletas asociadas al cliente que aun no han sido pagadas. Puede hacer clic en una boleta para ver su detalle completo.

### Credito Automatico

Si un cliente tiene saldo a favor (balance positivo), el sistema puede aplicar automaticamente ese credito al crear nuevas boletas de egreso para ese cliente.

---

## 8. Gestion de Materiales e Inventario

Acceda desde el menu **Materiales** (`/materials`).

### Crear un Material

1. Haga clic en **Nuevo Material**
2. Complete el formulario:

| Campo | Descripcion | Obligatorio |
| --- | --- | --- |
| Nombre | Nombre del material | Si |
| Categoria | Tipo o familia de material | Si |
| Unidad de Medida | kg, ton, unidad, metro | Si |
| Stock Actual | Cantidad disponible actual | Si (minimo 0) |
| Stock Minimo | Umbral para alerta de stock bajo | Si (minimo 0) |
| Precio Compra ARS | Precio promedio de compra en pesos | Al menos un precio de compra |
| Precio Compra USD | Precio promedio de compra en dolares | Al menos un precio de compra |
| Precio Venta ARS | Precio de venta en pesos | Al menos un precio de venta |
| Precio Venta USD | Precio de venta en dolares | Al menos un precio de venta |

3. Haga clic en **Guardar**

### Control de Stock

El stock se actualiza automaticamente al crear, editar o cancelar boletas:

- **Boleta de ingreso (compra)**: Suma al stock
- **Boleta de egreso (venta)**: Resta del stock
- **Cancelacion**: Revierte el efecto original
- **Edicion de boleta pendiente**: Revierte el stock anterior y aplica el nuevo

### Indicadores de Stock

| Estado | Condicion | Color |
| --- | --- | --- |
| **Normal** | Stock > stock minimo | Verde |
| **Medio** | Stock cercano al minimo | Amarillo |
| **Bajo** | Stock <= stock minimo | Rojo |

### Ajustar Stock Manualmente

Si necesita corregir el stock de un material sin crear una boleta:

1. Haga clic en **Ajustar** en la fila del material
2. Ingrese el nuevo valor de stock
3. Confirme el ajuste

### Tarjetas de Resumen

- Total de materiales
- Materiales con stock bajo
- Valor total del inventario

### Filtros

- **Categoria**: Filtra por familia de material
- **Unidad**: kg / ton / unidad / metro
- **Stock bajo**: Muestra solo materiales con stock por debajo del minimo
- **Busqueda**: Por nombre de material

### Acciones sobre un Material

| Accion | Descripcion |
| --- | --- |
| **Ajustar Stock** | Modifica el stock manualmente |
| **Editar** | Modifica los datos del material |
| **Eliminar** | Desactiva el material (soft delete) |

---

## 9. Caja (Movimientos de Dinero)

Acceda desde el menu **Cajas** (`/cash`).

La caja registra todos los movimientos de dinero del negocio, separados por moneda (ARS y USD).

### Tarjetas de Resumen

- **Saldo ARS**: Balance actual en pesos
- **Saldo USD**: Balance actual en dolares
- **Total Ingresos**: Suma de todos los ingresos del periodo filtrado
- **Total Egresos**: Suma de todos los egresos del periodo filtrado

### Registrar un Movimiento Manual

No todos los movimientos se generan desde boletas. Puede crear movimientos manuales para gastos operativos, servicios, etc.

1. Haga clic en **Nuevo Movimiento**
2. Complete el formulario:

| Campo | Descripcion | Obligatorio |
| --- | --- | --- |
| Tipo | Ingreso o Egreso | Si |
| Moneda | ARS o USD | Si |
| Monto | Cantidad (positiva, maximo 2 decimales) | Si |
| Categoria | Venta Material, Compra Material, Gastos Operativos, Servicios, Transferencia, Comisiones, Otros | Si |
| Descripcion | Detalle del movimiento (minimo 5, maximo 500 caracteres) | Si |

3. Haga clic en **Guardar**

### Movimientos Automaticos

Los siguientes movimientos se generan automaticamente:

- **Al pagar una boleta de ingreso**: Egreso de caja (se paga al proveedor)
- **Al pagar una boleta de egreso**: Ingreso de caja (se cobra al cliente)
- **Comisiones**: Egreso de caja al pagar boletas de egreso con cliente especial
- **Cancelacion de boleta pagada**: Movimiento inverso de reversion

### Lista de Movimientos

La tabla muestra:

- Fecha y hora
- Tipo (Ingreso / Egreso)
- Descripcion
- Categoria
- Monto con indicador de moneda
- Balance acumulado por moneda

La tabla esta paginada y muestra hasta 1000 movimientos.

### Filtros

- **Tipo**: Ingreso / Egreso
- **Moneda**: ARS / USD
- **Categoria**: Seleccion de categorias predefinidas
- **Rango de fechas**: Desde / Hasta

---

## 10. Reportes y Exportacion

Acceda desde el menu **Reportes** (`/reports`).

El modulo de reportes tiene 4 pestanas:

### 10.1 Movimientos

Muestra un resumen de movimientos de caja y boletas filtrados por rango de fechas.

**Datos disponibles**:

- Total de transacciones
- Ingresos y egresos por dia
- Distribucion por categoria

### 10.2 Materiales

Muestra el estado del inventario de materiales.

**Datos disponibles**:

- Nombre, stock actual, stock minimo
- Precios de compra y venta en la moneda seleccionada
- Ordenamiento por mayor o menor stock

### 10.3 Clientes

Muestra informacion consolidada por cliente.

**Datos disponibles**:

- Nombre del cliente
- Cantidad de transacciones
- Total facturado en ARS y USD
- Saldo de cuenta corriente en ARS y USD
- Ordenamiento por transacciones, monto facturado o saldo

### 10.4 Categorias

Muestra la distribucion de movimientos por categoria.

**Datos disponibles**:

- Porcentaje del total por categoria
- Montos por categoria

### Filtros Generales de Reportes

- **Rango de fechas**: Personalizable (desde / hasta)
- **Moneda**: ARS / USD (para vistas de materiales)

### Exportar Datos

Cada pestana de reportes tiene botones de exportacion:

| Formato | Descripcion |
| --- | --- |
| **CSV** | Archivo de texto separado por comas, compatible con cualquier programa |
| **Excel** | Formato CSV optimizado para Microsoft Excel (con codificacion UTF-8 BOM) |
| **PDF** | Documento formateado con logo, encabezado y paginacion |

Para exportar:

1. Aplique los filtros deseados
2. Haga clic en **CSV**, **Excel** o **PDF**
3. El archivo se descargara automaticamente

Los PDFs incluyen:

- Encabezado con titulo y fecha
- Tabla con los datos del reporte
- Pie de pagina con "Prensadora Marquez - Pagina X de Y"

---

## 11. Gestion de Usuarios

Acceda desde el menu **Usuarios** (`/users`). Solo disponible para **Administradores**.

### Invitar un Nuevo Usuario

1. Haga clic en **Nuevo Usuario**
2. Complete el formulario:

| Campo | Descripcion | Obligatorio |
| --- | --- | --- |
| Nombre Completo | Nombre y apellido del usuario | Si |
| Email | Correo electronico (sera su login) | Si |
| Rol | Administrador, Operador o Consultor | Si |

3. Haga clic en **Crear Usuario**
4. El usuario recibira un email de invitacion con un enlace para configurar su contrasena

### Editar un Usuario

1. Haga clic en **Editar** en la fila del usuario
2. Puede modificar: nombre, email, rol y estado (activo/inactivo)
3. Haga clic en **Guardar**

### Desactivar / Reactivar un Usuario

- **Desactivar**: El usuario no podra iniciar sesion. Sus datos se conservan.
- **Reactivar**: El usuario vuelve a tener acceso.

Ambas acciones solicitan confirmacion mediante un dialogo.

### Tarjetas de Resumen

- Total de usuarios
- Usuarios activos
- Distribucion por rol

---

## 12. Configuracion

Acceda desde el menu **Configuracion** (`/settings`). Solo disponible para **Administradores**.

### Feature Flags

La pantalla de configuracion permite activar o desactivar funcionalidades del sistema mediante interruptores (toggles):

- **Alertas de Dashboard**: Activa/desactiva las alertas de stock bajo en el Dashboard

Estos ajustes son en memoria y no se persisten entre sesiones del navegador.

---

## 13. Funcionalidades Transversales

### Tema Claro / Oscuro

Haga clic en el icono de **sol** o **luna** en el encabezado para alternar entre el modo claro y el modo oscuro. La preferencia se recuerda entre sesiones.

### Paginacion

Las tablas con muchos registros (caja, usuarios, reportes de clientes) incluyen controles de paginacion en la parte inferior:

- Navegacion por paginas
- Indicador de pagina actual

### Confirmaciones de Acciones Destructivas

Antes de eliminar, cancelar o desactivar cualquier registro, el sistema muestra un dialogo de confirmacion. Para cancelar boletas se solicita adicionalmente un motivo obligatorio.

### Validacion de Formularios

Todos los formularios validan los datos antes de enviarlos:

- Campos obligatorios se marcan con indicadores visuales
- Los errores se muestran debajo de cada campo
- El boton de guardar se habilita solo cuando el formulario es valido

### Permisos por Rol

Los botones, columnas y secciones que no corresponden a su rol se ocultan automaticamente. No se trata de un error: el sistema muestra solo lo que usted tiene permiso de ver y hacer.

---

## 14. Preguntas Frecuentes

### No veo el menu de Cajas / Usuarios / Configuracion

Su rol no tiene permisos para acceder a esas secciones. Contacte a un Administrador si necesita acceso.

### No puedo editar una boleta

Solo se pueden editar boletas en estado **Pendiente**. Las boletas pagadas o canceladas no son editables.

### Quiero cambiar el tipo de una boleta (ingreso por egreso)

No es posible cambiar el tipo de una boleta una vez creada. Debe cancelar la boleta actual y crear una nueva del tipo correcto.

### El stock de un material es incorrecto

Puede ajustar el stock manualmente desde el modulo de Materiales usando el boton **Ajustar**. El stock se actualizara sin necesidad de crear una boleta.

### Un cliente tiene saldo a favor, como lo uso?

El sistema aplica automaticamente el credito a favor del cliente al crear nuevas boletas de egreso (venta) asociadas a ese cliente.

### Como veo las comisiones pagadas?

Las comisiones se muestran de varias formas:

- En la **lista de boletas**: un badge "Com." indica que la boleta genero comision
- En las **estadisticas de boletas**: se muestran los totales de comisiones
- En la **caja**: los movimientos de comision aparecen con la categoria "Comisiones"

### Como exporto un reporte a PDF?

1. Vaya a **Reportes**
2. Seleccione la pestana deseada (Movimientos, Materiales, Clientes o Categorias)
3. Aplique los filtros que necesite
4. Haga clic en el boton **PDF**
5. El archivo se descarga automaticamente

### No puedo crear usuarios

Solo los **Administradores** pueden crear usuarios. Si necesita agregar un usuario, contacte a un Administrador.

### El sistema muestra "Solo lectura"

Usted tiene rol de **Consultor**. Este rol permite consultar informacion pero no crear ni modificar datos.

---

*Prensadora Marquez - Sistema de Gestion Integral*
*Documentacion generada el 3 de Abril de 2026*
