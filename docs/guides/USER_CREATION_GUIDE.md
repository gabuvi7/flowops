# 👥 Guía de Creación de Usuarios

## 🎯 Problema Resuelto

Cuando creas un usuario desde la aplicación, ahora se crea **tanto en Supabase Auth como en la tabla `users`**, permitiendo que el usuario pueda hacer login.

---

## 🔧 Configuración Necesaria

### 1. Obtener la Service Role Key de Supabase

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a **Settings** → **API**
3. En la sección **Project API keys**, copia la **`service_role` key** (secret)

⚠️ **IMPORTANTE:** Esta clave es **secreta** y tiene permisos de administrador. NUNCA la expongas en el código del cliente.

### 2. Agregar la Variable de Entorno

Agrega la siguiente línea a tu archivo `.env.local`:

```bash
SUPABASE_SERVICE_ROLE_KEY=tu-clave-service-role-aqui
```

Reemplaza `tu-clave-service-role-aqui` con la clave que copiaste.

### 3. Reiniciar el Servidor

```bash
npm run dev
```

---

## 📋 Cómo Funciona

### Flujo de Creación de Usuario

```
┌─────────────────────────────────────────────────────────────┐
│  1. Usuario completa el formulario en la app               │
│     - Email                                                 │
│     - Nombre Completo                                       │
│     - Rol (Administrador / Operador / Consultor)          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Hook llama a la API Route                               │
│     POST /api/users/create                                  │
│     Body: { email, full_name, role }                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  3. API Route usa Supabase Admin API                        │
│     a) Crear usuario en Supabase Auth                       │
│        - supabase.auth.admin.inviteUserByEmail()           │
│        - Se envía email de invitación automáticamente      │
│     b) Crear registro en tabla users                        │
│        - INSERT INTO users (id, email, full_name, role)    │
│        - Usa el mismo UUID del usuario de Auth             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  4. Usuario recibe email de invitación                      │
│     - Supabase envía automáticamente un email              │
│     - El usuario debe hacer click en el link               │
│     - Define su contraseña                                  │
│     - Ya puede hacer login                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Seguridad

### ¿Por qué usar Service Role Key?

La **Service Role Key** permite:

- ✅ Crear usuarios en Supabase Auth desde el servidor
- ✅ Enviar invitaciones por email automáticamente
- ✅ Bypass de Row Level Security (RLS) cuando es necesario
- ✅ Operaciones administrativas

### ¿Es seguro?

✅ **SÍ**, porque:

- La clave **solo se usa en el servidor** (API Route)
- **NUNCA** se expone al cliente
- Next.js **no incluye** variables sin `NEXT_PUBLIC_` en el bundle del cliente
- La API Route valida todos los datos antes de crear el usuario

---

## 📧 Email de Invitación

### ¿Qué recibe el usuario?

Cuando creas un usuario, Supabase envía automáticamente un email con:

- **Asunto:** "You have been invited"
- **Contenido:** Link de invitación para definir contraseña
- **Validez:** El link expira en 24 horas (configurable)

### Personalizar el Email

Para personalizar el email de invitación:

1. Ve a tu proyecto en Supabase Dashboard
2. Ve a **Authentication** → **Email Templates**
3. Selecciona **Invite user**
4. Personaliza el template con HTML

Ejemplo:

```html
<h2>Bienvenido a Prensadora Marquez</h2>
<p>Has sido invitado a unirte al sistema.</p>
<p>Haz click en el siguiente link para definir tu contraseña:</p>
<p><a href="{{ .ConfirmationURL }}">Activar cuenta</a></p>
```

---

## 🧪 Testing

### Crear un Usuario de Prueba

1. Ve a **Gestión de Usuarios** en la app
2. Click en **Nuevo Usuario**
3. Completa el formulario:
   - **Email:** test@prensadoramarquez.com
   - **Nombre:** Usuario de Prueba
   - **Rol:** Operador
4. Click en **Crear Usuario**

### Verificar la Creación

1. **En Supabase Dashboard:**

   - Ve a **Authentication** → **Users**
   - Deberías ver el nuevo usuario con estado "invited"

2. **En la Tabla users:**

   - Ve a **Table Editor** → **users**
   - Deberías ver el registro con el mismo UUID

3. **Email:**
   - Revisa el inbox del email que usaste
   - Si no llega, revisa spam

---

## 🛠️ Solución de Problemas

### Error: "SUPABASE_SERVICE_ROLE_KEY no está configurada"

**Causa:** Falta la variable de entorno.

**Solución:**

1. Verifica que `.env.local` existe
2. Verifica que tiene la línea `SUPABASE_SERVICE_ROLE_KEY=...`
3. Reinicia el servidor: `npm run dev`

---

### Error: "Error al crear usuario en Auth"

**Posibles causas:**

1. **Email ya existe:**

   - El email ya está registrado en Auth
   - Solución: Usa otro email o elimina el usuario existente

2. **Formato de email inválido:**

   - Verifica que el email tenga formato válido
   - Ejemplo: `usuario@dominio.com`

3. **Configuración de Auth:**
   - Ve a **Authentication** → **Settings** en Supabase
   - Verifica que "Enable email confirmations" esté activado

---

### No llega el email de invitación

**Posibles causas:**

1. **Email en spam:**

   - Revisa la carpeta de spam

2. **SMTP no configurado:**

   - En desarrollo, Supabase usa su propio SMTP
   - En producción, configura tu propio SMTP en **Settings** → **Auth**

3. **Rate limit de emails:**
   - Supabase limita emails en el plan gratuito
   - Verifica en Dashboard si hay errores

**Solución alternativa:**

- Obtén el link de confirmación desde Supabase Dashboard
- Ve a **Authentication** → **Users**
- Click en el usuario → **Send magic link**

---

### Error: "Error al crear registro del usuario"

**Causa:** Error al insertar en la tabla `users` después de crear en Auth.

**Qué hace la API:**

- Automáticamente elimina el usuario de Auth
- No deja datos inconsistentes

**Posibles causas:**

1. Constraint violation (ej: email duplicado en tabla)
2. Permisos de RLS muy restrictivos
3. Columnas requeridas faltantes

**Solución:**

- Verifica el error específico en la consola del servidor
- Ajusta las políticas de RLS si es necesario

---

## 📝 Código de Referencia

### API Route: `/app/api/users/create/route.ts`

```typescript
// Crear usuario en Auth
await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
  data: { full_name, role },
});

// Crear registro en tabla
await supabaseAdmin.from("users").insert({
  id: authUser.id, // Mismo UUID
  email,
  full_name,
  role,
  is_active: true,
});
```

### Hook: `hooks/queries/use-users-query.ts`

```typescript
// Llamar a la API route
const response = await fetch("/api/users/create", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, full_name, role }),
});
```

---

## 🎓 Recursos Adicionales

- [Supabase Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-api)
- [Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates)
- [Invite Users](https://supabase.com/docs/guides/auth/auth-invite)

---

**Última actualización:** 30 de septiembre de 2025  
**Versión:** 1.0.0
