# FlowOps

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Database-green?style=for-the-badge&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)

**FlowOps** es un ERP moderno para pymes: operaciones, inventario y finanzas en un solo lugar. Lema: *Del stock a la caja, en un solo sistema.* Mensaje: *Operaciones, inventario y finanzas unificados para tu negocio.*

## 🎯 Características Principales

### 📊 Dashboard Ejecutivo

- **Métricas en tiempo real**: Visualización de caja en pesos y dólares
- **Control de stock**: Monitoreo de materiales con alertas de stock bajo
- **Resumen diario**: Transacciones, ventas y compras del día
- **Indicadores clave**: Clientes activos, boletas procesadas, tendencias

### 👥 Gestión de Clientes

- **Registro completo**: Particulares y empresas con documentación
- **Cuenta corriente**: Control de saldos en ARS y USD
- **Clientes especiales**: Sistema de comisiones personalizado
- **Historial**: Seguimiento completo de transacciones

### 📦 Gestión de Materiales

- **Inventario detallado**: Cobre, aluminio, bronce, acero, plomo y más
- **Precios duales**: Cotizaciones en pesos argentinos y dólares
- **Control de stock**: Alertas automáticas de reposición
- **Categorización**: Organización por tipo de material

### 🧾 Sistema de Boletas

- **Boletas de ingreso**: Registro de compras de material
- **Boletas de egreso**: Ventas y entregas
- **Numeración automática**: Sistema de prefijos configurables
- **Estados**: Pendiente, pagada, cancelada
- **Descuentos**: Aplicación de descuentos por línea o total

### 💰 Control de Cajas

- **Dual currency**: Manejo de pesos argentinos y dólares
- **Movimientos**: Registro detallado de ingresos y egresos
- **Conciliación**: Balance automático de cajas
- **Reportes**: Flujo de efectivo y movimientos

### 📈 Reportes y Analytics

- **Reportes financieros**: Estado de resultados, flujo de caja
- **Análisis de ventas**: Por material, cliente, período
- **Inventario**: Rotación de stock, valorización
- **Exportación**: Generación de reportes en PDF/Excel

### 👤 Gestión de Usuarios

- **Roles diferenciados**: Administrador, Operador, Consultor
- **Permisos granulares**: Control de acceso por funcionalidad
- **Auditoría**: Registro de acciones por usuario

## 🛠 Stack Tecnológico

### Frontend

- **Next.js 16** - Framework React con App Router
- **React 19** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Framework de estilos
- **Radix UI** - Componentes de interfaz accesibles
- **Lucide React** - Iconografía moderna
- **React Hook Form** - Gestión de formularios
- **Zod** - Validación de esquemas

### Backend & Base de Datos

- **Supabase** - Backend as a Service
- **PostgreSQL** - Base de datos relacional
- **Row Level Security** - Seguridad a nivel de fila
- **Real-time subscriptions** - Actualizaciones en tiempo real

### Herramientas de Desarrollo

- **ESLint** - Linting de código
- **PostCSS** - Procesamiento de CSS
- **Geist Font** - Tipografía moderna

## 🚀 Instalación y Configuración

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Cuenta en Supabase

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/flowops.git
cd flowops
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

### 4. Configurar la base de datos

Ejecutar los scripts SQL en Supabase en el siguiente orden:

```bash
# 1. Crear las tablas
psql -f scripts/01-create-tables.sql

# 2. Habilitar Row Level Security
psql -f scripts/02-enable-rls.sql

# 3. Insertar datos iniciales
psql -f scripts/03-seed-data.sql

# 4. Crear funciones y triggers
psql -f scripts/04-functions-triggers.sql
```

### 5. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
flowops/
├── app/                    # App Router de Next.js
│   ├── globals.css        # Estilos globales
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Página principal
├── components/            # Componentes React
│   ├── ui/               # Componentes de interfaz base
│   ├── auth-forms.tsx    # Formularios de autenticación
│   ├── dashboard.tsx     # Dashboard principal
│   ├── client-management.tsx
│   ├── material-management.tsx
│   ├── ticket-management.tsx
│   ├── cash-control.tsx
│   ├── reports.tsx
│   └── user-management.tsx
├── docs/                 # 📚 Documentación técnica
│   ├── guides/          # Guías de desarrollo
│   ├── examples/        # Ejemplos de código
│   └── changelogs/      # Historial de cambios
├── hooks/                # Custom hooks
│   └── queries/         # React Query hooks
├── lib/                  # Utilidades y configuración
│   ├── supabase.ts      # Cliente de Supabase
│   ├── query-client.ts  # Configuración React Query
│   ├── logger.ts        # Sistema de logging
│   └── utils.ts         # Funciones utilitarias
├── scripts/             # Scripts SQL de base de datos
├── types/               # Definiciones de tipos TypeScript
└── middleware.ts        # Middleware de Next.js
```

## 💼 Uso del Sistema

### Autenticación

1. Acceder a la aplicación
2. Ingresar credenciales de usuario
3. El sistema validará permisos según el rol asignado

### Flujo de Trabajo Típico

1. **Recepción de material**: Crear boleta de ingreso
2. **Registro en inventario**: Actualización automática de stock
3. **Cotización**: Establecer precios de venta
4. **Venta**: Generar boleta de egreso
5. **Control de caja**: Registrar movimiento financiero
6. **Reportes**: Análisis de operaciones

## 🔒 Seguridad

- **Autenticación**: Sistema de usuarios con Supabase Auth
- **Autorización**: Control de acceso basado en roles
- **RLS**: Row Level Security en base de datos
- **Validación**: Esquemas Zod para validación de datos
- **HTTPS**: Comunicación segura en producción

## 📊 Características Técnicas

### Performance

- **SSR/SSG**: Renderizado optimizado con Next.js
- **Code Splitting**: Carga bajo demanda de componentes
- **Optimización de imágenes**: Next.js Image Optimization
- **Caching**: Estrategias de cache inteligente

### Responsive Design

- **Mobile First**: Diseño adaptativo para todos los dispositivos
- **Touch Friendly**: Interfaz optimizada para dispositivos táctiles
- **Accesibilidad**: Componentes accesibles con Radix UI

## 🚀 Deployment

### Vercel (Recomendado)

```bash
# Conectar con Vercel
vercel

# Configurar variables de entorno en Vercel Dashboard
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Docker

```dockerfile
# Dockerfile incluido para deployment containerizado
docker build -t flowops .
docker run -p 3000:3000 flowops
```

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📚 Documentación

### Documentación Técnica Completa

Toda la documentación del proyecto está organizada en la carpeta **`docs/`**:

- **[📖 Índice de Documentación](./docs/README.md)** - Guía completa
- **[🛡️ Manejo de Errores](./docs/guides/ERROR_HANDLING_GUIDE.md)** - Sistema de error handling
- **[🔄 React Query](./docs/guides/REACT_QUERY_GUIDE.md)** - Manejo de estado del servidor
- **[💡 Ejemplos de Código](./docs/examples/EXAMPLE_USAGE.tsx)** - Ejemplos prácticos

### Quick Links

- [Ver toda la documentación](./DOCUMENTATION.md)
- [Changelogs](./docs/changelogs/)

---

## 📝 Scripts Disponibles

```bash
npm run dev          # Desarrollo local
npm run build        # Build de producción
npm run start        # Servidor de producción
npm run lint         # Linting del código
```

## 🐛 Reportar Problemas

Si encuentras algún bug o tienes sugerencias:

1. Revisar [issues existentes](https://github.com/tu-usuario/flowops/issues)
2. Crear un nuevo issue con descripción detallada
3. Incluir pasos para reproducir el problema

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 👨‍💻 Autor

**GU Solutions - Gabriel Uviedo LLC**

- GitHub: [@gabuvi7](https://github.com/gabuvi7)

## 🙏 Agradecimientos

- [Next.js](https://nextjs.org/) por el excelente framework
- [Supabase](https://supabase.com/) por el backend as a service
- [Radix UI](https://www.radix-ui.com/) por los componentes accesibles
- [Tailwind CSS](https://tailwindcss.com/) por el sistema de estilos

---

⭐ **¿Te gusta el proyecto? ¡Dale una estrella en GitHub!**

---

_FlowOps — ERP de operaciones para negocios en crecimiento (inventario, caja y más)._
