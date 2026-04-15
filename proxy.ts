import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig, isSupabaseConfigured } from "@/lib/config";

/**
 * Proxy de Next.js para manejar autenticación y protección de rutas.
 * - Rutas de página protegidas redirigen a /login si no hay sesión.
 * - Rutas de API protegidas devuelven 401 JSON si no hay sesión.
 * Usa la configuración validada centralmente desde lib/config.ts.
 */
export default async function proxy(request: NextRequest) {
  // Verificar si Supabase está configurado
  if (!isSupabaseConfigured()) {
    // Si no hay configuración, permitir acceso normal (modo desarrollo sin backend)
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    supabaseConfig.url,
    supabaseConfig.anonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANTE: Evita escribir lógica entre createServerClient y
  // supabase.auth.getUser(). Un simple error podría hacer que el usuario
  // sea redirigido aleatoriamente al login.

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Rutas públicas (no requieren autenticación)
  const publicRoutes = ["/login", "/auth/accept-invitation", "/auth/callback", "/reset-password"];
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  const isApiRoute = pathname.startsWith("/api");

  // Para rutas de API: devolver 401 JSON si no está autenticado
  // (cada route handler puede hacer checks adicionales de autorización)
  if (isApiRoute && !user) {
    return NextResponse.json(
      { error: "No autenticado" },
      { status: 401 }
    );
  }

  // Rutas protegidas de páginas (todas excepto las públicas y la raíz)
  const isProtectedRoute = !isPublicRoute && !isApiRoute && pathname !== "/";

  // Redirigir a login si intenta acceder a ruta protegida sin autenticación
  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirigir usuarios autenticados lejos de páginas de auth hacia dashboard
  // (excepto reset-password que necesita la sesión temporal para cambiar la contraseña)
  if (
    user &&
    (pathname === "/login" || pathname === "/") &&
    pathname !== "/reset-password"
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // IMPORTANTE: Debes devolver la respuesta supabaseResponse. Si creas una nueva
  // respuesta aquí, asegúrate de:
  // 1. Copiar las cookies usando supabaseResponse.cookies.getAll()
  // 2. Copiar los headers usando supabaseResponse.headers.forEach(...)
  // 3. Copiar el status y statusText
  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Coincidir con todas las rutas de solicitud excepto las que comienzan con:
     * - _next/static (archivos estáticos)
     * - _next/image (archivos de optimización de imágenes)
     * - favicon.ico (archivo favicon)
     * Siéntete libre de modificar este patrón para incluir más rutas.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
