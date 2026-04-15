Propuesta Comercial



Proyecto: Sistema de Control de Caja y Gestión de Inventario 


Cliente: Prensadora Marquez


Desarrollador: GU Solutions


Fecha: 28 de septiembre de 2025

Índice

1. Resumen Ejecutivo	2
2. Introducción y Antecedentes	2
3. Alcance del Proyecto	2
3.1. Funcionalidades y Entregables	2
3.2. Exclusiones	3
4. Enfoque Técnico y Metodología	3
5. Estimaciones	4
6. Presupuesto y Condiciones de Pago	6
6.1. Costos de Infraestructura (Hosting)	6
7. Propiedad Intelectual y Acceso	7
8. Riesgos y Mitigación	7
9. Garantía y Mantenimiento Post-Entrega	7
10. Conclusión y Próximos Pasos	8


1. Resumen Ejecutivo
El presente documento describe la propuesta de desarrollo para un sistema de control de caja y gestión de inventario bi-monetario, diseñado para optimizar las operaciones de su empresa de compra y venta de metales. El objetivo principal es reemplazar los procesos manuales basados en hojas de cálculo con una solución digital y automatizada. Este sistema permitirá gestionar de forma eficiente las transacciones en pesos y dólares, controlar el stock de materiales en tiempo real y obtener reportes precisos, lo que reducirá errores y mejorará la toma de decisiones.

2. Introducción y Antecedentes
Actualmente, la gestión de su negocio se realiza a través de boletas manuales y registros en hojas de cálculo, lo que consume tiempo y es propenso a errores humanos. Esta metodología dificulta la obtención de una visión clara del estado financiero y de inventario de forma inmediata. El sistema propuesto busca resolver estos desafíos, proporcionando una plataforma centralizada y automatizada que le dará control y visibilidad completa sobre el negocio.

3. Alcance del Proyecto
El sistema a desarrollar se centrará en las siguientes funcionalidades clave para la primera versión (V1).
3.1. Funcionalidades y Entregables
Gestión de Caja Bi-Monetaria:
Control separado de una caja en pesos (ARS) y otra en dólares (USD).
Actualización automática de saldos de caja al registrar boletas.
Gestión de Boletas (Ingreso y Egreso):
Creación de boletas de ingreso (compra de material) y egreso (venta de material).
Registro del precio unitario de forma manual por el usuario.
Opción para marcar boletas como "pendiente" o "pagada" para gestionar saldos a pagar.
Creación del cliente tras crear una boleta, (en la misma se brinda información necesaria del cliente para poder crearlo)
Gestión de Clientes:
ABM de clientes 
Diferenciación entre clientes particulares (sin identificación ni cuenta corriente) y no particulares.
Creación automática de cuentas corrientes para clientes no particulares al generar la primera boleta.
Campos de cliente: nombre, apellido, razón social, CUIT o DNI (opcionales).
Opción para marcar clientes como especiales y registrar un porcentaje de comisión.

Gestión de Inventario y Stock:
ABM de materiales (agregar, eliminar, modificar).
Control automático de stock: el stock aumenta con boletas de ingreso y disminuye con boletas de egreso de material/mercadería.
Reportes y Exportación:
Reporte de movimiento de materiales diarios (comprado vs vendido), con filtros por tipo.
Reporte de caja diaria y de entrada de materiales, exportables a formato CSV/Excel y/o PDF para su impresión.
3.2. Exclusiones
Módulo de notificaciones automatizadas.
Reportes avanzados.
Otras funcionalidades no especificadas en la V1.

4. Enfoque Técnico y Metodología
El proyecto será desarrollado utilizando tecnologías modernas y escalables, con un enfoque en la agilidad para garantizar una entrega de valor constante.
Tecnologías:
Frontend: Se utilizará Next.js para construir una interfaz de usuario rápida y eficiente con despliegue en la plataforma Vercel para asegurar un rendimiento óptimo y escalabilidad.
Backend y Base de Datos: Se empleará Supabase, una solución integral que nos provee una base de datos PostgreSQL, un sistema de autenticación de usuarios y APIs.
Metodología de Desarrollo:
Se implementará una metodología ágil que nos permitirá realizar entregas incrementales. Realizaremos reuniones de seguimiento periódicas para revisar el progreso y adaptar el plan según sus necesidades.


5. Estimaciones
A continuación, se presenta un desglose del tiempo estimado para el desarrollo de la V1 del sistema, basado en una jornada de 8 horas diarias de lunes a viernes.

Módulo o Tarea
Días estimados
Relevamiento, análisis y planificación del proyecto
*
Diseño de interfaces de la plataforma
*
Configuración de cuentas de GitHub, Supabase, Vercel, Jira y Base del Proyecto
2
Autenticación y configuración del sistema de Usuarios en Supabase
2
Base de Datos
1
ABM de Usuarios
3
Alta de usuarios


Baja de usuarios


Modificación de usuarios


ABM de Clientes
3
Alta de clientes


Baja de clientes


Modificación de clientes


ABM de Materiales y Stock
3
Alta de materiales


Baja de materiales


Modificación de materiales


Lógica del manejo de stock


ABM Boletas de Ingreso de Material
3
Alta de boleta de ingreso


Baja de boleta de ingreso


Modificación de boleta de ingreso


Lógica de boleta de ingreso


ABM Boletas de Egreso de Material
3
Alta de boleta de egreso


Baja de boleta de egreso


Modificación de boleta de ingreso


Lógica de boleta de egreso


Control de Stock Automático
1
Vista de stock de materiales


Lógica del stock de materiales


Caja en Pesos (ARS)
0.5
Vista de la caja en pesos


Lógica de la caja en pesos


Caja en Dólares (USD)
0.5
Vista de la caja en dólares


Lógica de la caja en dólares


Comisiones para Clientes Especiales
0.5
Lógica de comisiones


Reporte de caja diaria
1
Tabla para el reporte de caja


Lógica para obtener el reporte


Reporte de boletas
1
Tabla para el reporte de boleta


Lógica para obtener el reporte


Exportación de Reportes a CSV/Excel o PDF
1
Testing Funcional de todo el sistema
*
Configuración y Despliegue
1
Documentación del Sistema
1
Total General
27,5 días hábiles

El tiempo total estimado para la entrega del proyecto es de 27,5 días hábiles (aproximadamente 6 semanas). 
*En este caso no se tomarán en cuenta los días para el relevamiento, análisis, planificación del proyecto, el diseño de las interfaces de la plataforma y el testing funcional del sistema

6. Presupuesto y Condiciones de Pago
El presupuesto para la primera versión del sistema se presenta bajo un modelo de precio fijo. 
Basado en la estimación de 220 horas de trabajo para el proyecto, el cálculo es el siguiente:
Tarifa: $20 USD / hora 
Costo Total del Proyecto: $4400 USD
Condiciones de Pago:
Se abonará a la finalización y entrega del sistema en producción.
6.1. Costos de Infraestructura (Hosting)
El proyecto se desplegará en la plataforma Vercel para el frontend, y la base de datos será alojada en Supabase. Ambas plataformas ofrecen un plan gratuito que es suficiente para el inicio del proyecto y para la mayoría de las operaciones diarias.
Sin embargo, si el uso del sistema crece significativamente (en volumen de datos, número de usuarios concurrentes o requerimientos de almacenamiento), podría ser necesario actualizar la suscripción a un plan de pago en alguna de las dos plataformas. Este costo es ajeno al desarrollo del software y se gestionaría directamente con los proveedores. Los planes de pago de Supabase tienen un costo mensual, que a la fecha de este documento, comienzan en $25 USD por mes. Mientras que los planes de pago de Vercel tienen un costo mensual, a la fecha del documento, desde $20 USD por mes. 
Se pueden consultar los detalles de los planes de precios de Supabase en el siguiente enlace: https://supabase.com/pricing. 
Los detalles de Vercel están en el siguiente link: https://vercel.com/pricing

7. Propiedad Intelectual y Acceso
Una vez completado el proyecto y recibido el pago final, la propiedad intelectual y el código fuente del software desarrollado pertenecerán en su totalidad al cliente.
Esto incluye:
El código fuente del proyecto, el cual será entregado en un repositorio compartido (como GitHub).
La titularidad y el acceso completo a las cuentas de los servicios utilizados para el proyecto (por ejemplo, la cuenta de Supabase y Vercel), para que el cliente tenga control total sobre su infraestructura y datos.
El desarrollador mantendrá una copia del código para su portafolio.
8. Riesgos y Mitigación
Se ha identificado el riesgo de cambios en los requerimientos una vez iniciado el desarrollo. Sin embargo, nuestra metodología ágil nos permite adaptarnos. Los cambios significativos que alteren el alcance inicial podrían requerir una reevaluación del cronograma y el presupuesto, la cual será comunicada y acordada de antemano.

9. Garantía y Mantenimiento Post-Entrega
Período de Garantía:
Se ofrece una garantía gratuita de 30 días a partir de la fecha de entrega y despliegue del sistema en producción. Durante este periodo, cualquier error o bug funcional que se haya pasado por alto en la etapa de desarrollo será corregido sin costo adicional.
Exclusiones de la Garantía:
La garantía no cubre las siguientes situaciones, las cuales serían tratadas como un nuevo servicio con un costo aparte:
Desarrollo de nuevas funcionalidades no incluidas en el alcance original (V1).
Modificaciones a las funcionalidades existentes.
Problemas derivados de cambios en el entorno del cliente o alteraciones manuales del código fuente.
Mantenimiento y Soporte Futuro:
Una vez finalizado el período de garantía, se ofrecerá de forma 'on-demand', bajo cotización previa y con una tarifa por hora, para cubrir actualizaciones, mejoras o soporte técnico.

10. Conclusión y Próximos Pasos
Este sistema digitalizará las operaciones del negocio, dando un mejor control sobre el mismo, permitiéndole tomar decisiones informadas y estratégicas basadas en datos concretos.
El próximo paso es la revisión de este documento, responder a cualquier pregunta que pueda haber y, sí están de acuerdo, se da inicio al proyecto.
