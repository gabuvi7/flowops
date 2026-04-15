# 🔐 Configuración de Supabase Auth para Invitaciones

## 🎯 Problema que Resuelve

Esta guía te ayudará a configurar correctamente Supabase Auth para que:

- Los usuarios invitados puedan establecer su contraseña
- El link de invitación redirija a la página correcta
- El flujo de autenticación funcione sin problemas

---

## 📋 Configuración Paso a Paso

### 1. Configurar URLs de Redirección en Supabase

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a **Authentication** → **URL Configuration**
3. Encuentra la sección **Redirect URLs**

4. Agrega las siguientes URLs:

**Para Desarrollo:**

```
http://localhost:3000/auth/accept-invitation
```

**Para Producción:**

```
https://tu-dominio.com/auth/accept-invitation
```

5. Click en **Save**

---

### 2. Configurar Variables de Entorno

Agrega a tu `.env.local`:

```bash
# URL de redirección para invitaciones
# Desarrollo
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/accept-invitation

# Producción (cuando despliegues)
NEXT_PUBLIC_SUPABASE_REDIRECT_URL=https://tu-dominio.com/auth/accept-invitation
```

---

### 3. Personalizar el Email de Invitación (Opcional)

1. En Supabase Dashboard, ve a **Authentication** → **Email Templates**
2. Selecciona **Invite user**
3. Personaliza el template:

```html
<h2>Bienvenido a Prensadora Marquez</h2>

<p>Has sido invitado a unirte al sistema de gestión.</p>

<p>Tu cuenta ha sido creada con el email: <strong>{{ .Email }}</strong></p>

<p>
  Haz click en el siguiente botón para activar tu cuenta y establecer tu
  contraseña:
</p>

<p>
  <a
    href="{{ .ConfirmationURL }}"
    style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;"
  >
    Activar Cuenta
  </a>
</p>

<p style="color: #666; font-size: 14px;">Este link expira en 24 horas.</p>

<p style="color: #666; font-size: 12px;">
  Si no solicitaste esta invitación, puedes ignorar este email.
</p>
```

4. Click en **Save**

---

### 4. Configurar Opciones de Autenticación

1. Ve a **Authentication** → **Providers**
2. Asegúrate que **Email** esté habilitado
3. Ve a **Authentication** → **Settings**
4. Configura:

```
✓ Enable email confirmations: ON (habilitado)
✓ Secure email change: ON (habilitado)
✓ Enable custom SMTP: OFF (en desarrollo, ON en producción)
```

---

## 🔄 Flujo Completo de Invitación

```
┌─────────────────────────────────────────────────────────────┐
│  1. Admin crea usuario en la app                            │
│     → Completa formulario (email, nombre, rol)             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Sistema crea usuario                                     │
│     → Supabase Auth (con estado "invited")                  │
│     → Tabla users en BD                                     │
│     → Envía email de invitación                             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  3. Usuario recibe email                                     │
│     → Click en "Activar Cuenta"                             │
│     → Redirige a: /auth/accept-invitation                   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  4. Página de activación                                     │
│     → Verifica token de invitación                          │
│     → Muestra formulario para establecer contraseña         │
│     → Valida requisitos de contraseña                       │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  5. Usuario establece contraseña                            │
│     → updateUser({ password: "..." })                       │
│     → Estado cambia a "confirmed"                            │
│     → Sesión activa automáticamente                         │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  6. Redirige al dashboard                                    │
│     → Usuario ya autenticado                                 │
│     → Puede usar la aplicación                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧪 Testing del Flujo

### Test Completo

1. **Crear usuario:**

   ```
   - Ve a Gestión de Usuarios
   - Crea un usuario con tu email real
   - Verifica mensaje de éxito
   ```

2. **Verificar creación:**

   ```
   Supabase Dashboard → Authentication → Users
   Deberías ver:
   - Email: tu-email@ejemplo.com
   - Status: invited (color amarillo)
   ```

3. **Revisar email:**

   ```
   - Revisa tu inbox (y spam)
   - Asunto: "You have been invited" o personalizado
   - Click en el botón/link
   ```

4. **Establecer contraseña:**

   ```
   - Deberías ver la página: /auth/accept-invitation
   - Completa el formulario de contraseña
   - Requisitos:
     • Mínimo 8 caracteres
     • Al menos 1 mayúscula
     • Al menos 1 minúscula
     • Al menos 1 número
   - Click en "Establecer contraseña"
   ```

5. **Verificar activación:**

   ```
   - Deberías ver mensaje de éxito
   - Redirección automática al dashboard
   - Usuario autenticado
   ```

6. **Verificar en Supabase:**
   ```
   Supabase Dashboard → Authentication → Users
   Status cambió de "invited" a "confirmed" (color verde)
   ```

---

## 🛠️ Solución de Problemas

### Problema: "Link de invitación inválido o expirado"

**Causas posibles:**

1. **Link ya usado:**

   - Los links de invitación son de un solo uso
   - Solución: Eliminar el usuario y crear la invitación nuevamente

2. **Link expirado:**

   - Los links expiran en 24 horas por defecto
   - Solución: Crear nueva invitación

3. **URL de redirección incorrecta:**

   - El link no tiene el token correcto
   - Solución: Verificar URLs en Supabase Dashboard

4. **Tokens no encontrados en la URL:**

   - **Síntoma:** Error inmediato "No se encontraron tokens de acceso"
   - **Causa:** El link no contiene `access_token` y `refresh_token` en la URL
   - **Verificar:**

     ```
     El link puede tener dos formatos:

     Formato 1 (Query params):
     http://localhost:3000/auth/accept-invitation?access_token=XXX&refresh_token=YYY&type=invite

     Formato 2 (Hash fragment - más común):
     http://localhost:3000/auth/accept-invitation#access_token=XXX&refresh_token=YYY&type=invite
     ```

   - **Nota importante:**
     - Supabase por defecto envía los tokens en el **hash fragment** (`#`)
     - El código ahora maneja ambos formatos automáticamente
     - Si ves un link con `#`, es normal y funcionará correctamente
   - **Solución:**
     - Verifica que el template de email use `{{ .ConfirmationURL }}`
     - Verifica la configuración de redirect URLs en Supabase
     - Revisa la consola del navegador (F12) para ver el link completo
     - Si el link no tiene tokens, el problema está en la configuración de Supabase

**Cómo reenviar invitación:**

```
1. Supabase Dashboard → Authentication → Users
2. Encuentra el usuario
3. Click en los 3 puntos (...)
4. "Send magic link" o "Resend invitation"
```

---

### Problema: "Error al establecer la contraseña"

**Causas posibles:**

1. **Contraseña no cumple requisitos:**

   - Verifica que cumpla todos los requisitos
   - Mínimo 8 caracteres, mayúscula, minúscula, número

2. **Sesión expirada:**

   - El usuario tardó mucho en establecer la contraseña
   - Solución: Usar el link nuevamente (si aún no expiró)

3. **Configuración de Auth:**
   ```
   Supabase → Authentication → Settings
   Verifica:
   - Password requirements están correctos
   - Enable email confirmations: ON
   ```

---

### Problema: Redirige a página incorrecta

**Causa:** URL de redirección no configurada correctamente

**Solución:**

1. Verifica `.env.local`:

   ```bash
   NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/accept-invitation
   ```

2. Verifica Supabase Dashboard:

   ```
   Authentication → URL Configuration → Redirect URLs
   Debe incluir: http://localhost:3000/auth/accept-invitation
   ```

3. Reinicia el servidor:
   ```bash
   npm run dev
   ```

---

### Problema: No llega el email

**Soluciones:**

1. **Revisa spam/correo no deseado**

2. **Verifica configuración de SMTP:**

   ```
   Supabase → Settings → Authentication
   En desarrollo: Usa SMTP de Supabase (automático)
   En producción: Configura tu propio SMTP
   ```

3. **Verifica rate limits:**

   ```
   Supabase tiene límites de emails por hora
   Dashboard → Settings → Authentication → Rate Limits
   ```

4. **Alternativa - Obtener link manualmente:**
   ```
   Supabase Dashboard → Authentication → Users
   → Click en usuario → "Send magic link"
   → Copia el link de los logs
   ```

---

## 📧 Configurar SMTP Personalizado (Producción)

Para emails más profesionales en producción:

1. **Obtener credenciales SMTP:**

   - Gmail, SendGrid, AWS SES, etc.

2. **Configurar en Supabase:**

   ```
   Settings → Authentication → SMTP Settings

   Host: smtp.gmail.com (ejemplo)
   Port: 587
   Username: tu-email@gmail.com
   Password: tu-password-de-app
   Sender email: noreply@tu-dominio.com
   Sender name: Prensadora Marquez
   ```

3. **Guardar y probar**

---

## 🔐 Seguridad

### Mejores Prácticas

1. **URLs de redirección:**

   - Solo agrega URLs que controles
   - No uses wildcards (\*) en producción
   - Verifica HTTPS en producción

2. **Contraseñas:**

   - Establece requisitos fuertes
   - Considera habilitar 2FA
   - Configura rate limiting

3. **Emails:**

   - Personaliza templates
   - Incluye información de soporte
   - Agrega disclaimer de seguridad

4. **Monitoring:**
   - Revisa logs de autenticación
   - Monitorea intentos fallidos
   - Alerta sobre actividad sospechosa

---

## 📝 Checklist de Configuración

Antes de usar invitaciones en producción:

- [ ] URLs de redirección configuradas en Supabase
- [ ] Variables de entorno correctas
- [ ] Template de email personalizado
- [ ] SMTP configurado (producción)
- [ ] Requisitos de contraseña definidos
- [ ] Testing completo del flujo
- [ ] Página /auth/accept-invitation funcionando
- [ ] Service Role Key configurada
- [ ] Rate limits apropiados
- [ ] Monitoreo configurado

---

## 🔗 Ver También

- [Guía de Creación de Usuarios](./USER_CREATION_GUIDE.md)
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Email Templates](https://supabase.com/docs/guides/auth/auth-email-templates)

---

**Última actualización:** 30 de septiembre de 2025  
**Versión:** 1.0.0
