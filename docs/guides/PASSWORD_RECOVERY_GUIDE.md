# Guía de Recuperación de Contraseña (resetPasswordForEmail + PKCE)

## Funcionalidad

Sistema de recuperación de contraseña usando `resetPasswordForEmail` de Supabase con flujo PKCE (Proof Key for Code Exchange). El usuario recibe un enlace por email que lo redirige a la app con una sesión temporal para cambiar su contraseña.

---

## Configuración en Supabase Dashboard

### 1. Authentication → URL Configuration

- **Site URL**: la URL de producción de la app (ej: `https://tuapp.vercel.app`)
- **Redirect URLs**: agregar todas las URLs válidas de callback:
  - `http://localhost:3000/auth/callback` (desarrollo)
  - `https://tuapp.vercel.app/auth/callback` (producción)

### 2. Authentication → Providers → Email

Asegurarse de tener habilitado:
- **Enable Email provider**: activado

### 3. Authentication → Email Templates → Reset Password (opcional)

El template por defecto de Supabase funciona. Para personalizar:

```html
<h2>Restablecer Contraseña - Prensadora Marquez</h2>
<p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p>
<p><a href="{{ .ConfirmationURL }}">Restablecer Contraseña</a></p>
<p>Si no solicitaste este cambio, ignora este email.</p>
```

### 4. Variables de Entorno

Solo se necesitan las variables básicas de Supabase:

```bash
NEXT_PUBLIC_SUPABASE_URL=tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon
```

---

## Flujo del Usuario

```
1. Usuario en /login → click "¿Olvidaste tu contraseña?"
2. Ingresa su email → app llama resetPasswordForEmail(email, { redirectTo })
3. Supabase envía email con enlace de recuperación
4. Usuario hace click en el enlace
5. Supabase redirige a /auth/callback?code=XXX&next=/reset-password
6. El callback intercambia el código por una sesión (server-side)
7. Se establecen cookies de sesión y se redirige a /reset-password
8. Usuario ingresa nueva contraseña (2 veces)
9. App llama updateUser({ password })
10. Éxito → redirect a /login
```

---

## Arquitectura

### Archivos involucrados

| Archivo | Responsabilidad |
|---------|-----------------|
| `components/auth-forms.tsx` | `ForgotPasswordForm` — input de email + envío del enlace |
| `components/auth-provider.tsx` | `resetPassword()` llama `resetPasswordForEmail`; `updatePassword()` llama `updateUser` |
| `app/auth/callback/route.ts` | Route handler que intercambia código PKCE por sesión |
| `app/reset-password/page.tsx` | Formulario de nueva contraseña (requiere sesión activa) |
| `proxy.ts` | `/auth/callback` y `/reset-password` como rutas públicas |

### Flujo técnico

```
resetPasswordForEmail(email, { redirectTo: origin/auth/callback?next=/reset-password })
  → Supabase envía email con link
  → Link redirige a: /auth/callback?code=XXX&next=/reset-password
  → GET /auth/callback:
      exchangeCodeForSession(code) → establece cookies de sesión
      redirect a /reset-password
  → /reset-password:
      useAuth().supabaseUser existe → mostrar form
      updatePassword(newPassword) → updateUser({ password })
```

---

## Seguridad

- **PKCE**: El código de autorización solo es válido una vez y se intercambia server-side
- **Expiración**: El enlace expira después de 1 hora (configurable en Supabase)
- **Un solo uso**: Una vez usado el enlace, queda invalidado
- **No revela existencia**: Supabase no indica si el email existe o no
- **Rate limiting**: Supabase aplica rate limiting por defecto en envío de emails
- **Sesión temporal**: La sesión creada por el callback permite cambiar la contraseña

---

## Cómo Probar

### Flujo completo en desarrollo

1. Iniciar el servidor: `npm run dev`
2. Ir a `http://localhost:3000/login`
3. Click en "¿Olvidaste tu contraseña?"
4. Ingresar email de un usuario existente
5. Verificar en Supabase Dashboard → Authentication → Users que se envió el email
6. En desarrollo, copiar el enlace del email desde el dashboard
7. Abrir el enlace en el navegador
8. Ingresar nueva contraseña
9. Verificar login con la nueva contraseña

### Verificar rutas públicas

Las siguientes rutas deben ser accesibles sin autenticación:
- `/login`
- `/auth/callback`
- `/reset-password`
- `/auth/accept-invitation`

---

## Troubleshooting

### "Enlace Inválido" al llegar a /reset-password

**Causas:**
- El enlace expiró (más de 1 hora)
- El código ya fue usado
- Las redirect URLs no están configuradas en Supabase Dashboard

**Solución:**
1. Verificar que `http://localhost:3000/auth/callback` (o la URL de producción) esté en Redirect URLs del dashboard
2. Solicitar un nuevo enlace
3. Revisar logs del servidor para errores en `exchangeCodeForSession`

### No recibo el email

**Causas:**
- Email en carpeta de spam
- Usuario no existe en el sistema
- Rate limiting de Supabase

**Solución:**
1. Revisar spam/promociones
2. Verificar que el usuario existe en Supabase Dashboard → Authentication → Users
3. Esperar unos minutos si se han hecho muchos intentos

### Error al actualizar la contraseña

**Causas:**
- Sesión expiró entre el callback y el submit del form
- Contraseña no cumple requisitos mínimos

**Solución:**
1. Solicitar un nuevo enlace de recuperación
2. Verificar que la contraseña tenga al menos 6 caracteres
