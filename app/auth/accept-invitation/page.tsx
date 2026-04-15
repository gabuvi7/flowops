"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { useBranding } from "@/components/i18n/branding-provider";

export default function AcceptInvitationPage() {
  const { branding } = useBranding();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    // Verificar si hay un token de invitación válido
    const checkInvitation = async () => {
      const supabase = createClient();

      // Obtener los tokens de la URL
      let access_token: string | null = null;
      let refresh_token: string | null = null;

      // Primero intentar obtener tokens de query parameters (?access_token=...)
      access_token = searchParams.get("access_token");
      refresh_token = searchParams.get("refresh_token");

      // Si no están en query params, intentar obtenerlos del hash fragment (#access_token=...)
      if (
        !access_token &&
        typeof window !== "undefined" &&
        window.location.hash
      ) {
        const hashParams = new URLSearchParams(
          window.location.hash.substring(1)
        );
        access_token = hashParams.get("access_token");
        refresh_token = hashParams.get("refresh_token");
      }

      // Si no hay tokens en ningún lugar, mostrar error
      if (!access_token) {
        setError(
          "Link de invitación inválido o expirado. No se encontraron tokens de acceso."
        );
        setVerifying(false);
        return;
      }

      try {
        // Establecer la sesión con los tokens de la URL
        const { data: sessionData, error: sessionError } =
          await supabase.auth.setSession({
            access_token,
            refresh_token: refresh_token || "",
          });

        if (sessionError) {
          console.error("Error al establecer sesión:", sessionError);
          setError(
            `Link de invitación inválido o expirado: ${sessionError.message}`
          );
          setVerifying(false);
          return;
        }

        if (!sessionData.user) {
          setError("No se pudo obtener información del usuario");
          setVerifying(false);
          return;
        }

        // Guardar el email del usuario
        if (sessionData.user.email) {
          setUserEmail(sessionData.user.email);
        }

        setVerifying(false);
      } catch (err: any) {
        console.error("Error al verificar invitación:", err);
        setError("Error al verificar la invitación");
        setVerifying(false);
      }
    };

    checkInvitation();
  }, [searchParams]);

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres";
    }
    if (!/[A-Z]/.test(pwd)) {
      return "La contraseña debe contener al menos una mayúscula";
    }
    if (!/[a-z]/.test(pwd)) {
      return "La contraseña debe contener al menos una minúscula";
    }
    if (!/[0-9]/.test(pwd)) {
      return "La contraseña debe contener al menos un número";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validar contraseñas
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      // Actualizar la contraseña del usuario
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        throw updateError;
      }

      // Éxito - mostrar mensaje y redirigir
      setSuccess(true);

      // Esperar 2 segundos y redirigir al dashboard
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err: any) {
      console.error("Error al establecer contraseña:", err);
      setError(err.message || "Error al establecer la contraseña");
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4 py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Verificando invitación...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !userEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>
              No se pudo verificar la invitación
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push("/")}
            >
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4 py-8">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <h2 className="text-2xl font-bold">¡Contraseña establecida!</h2>
              <p className="text-center text-muted-foreground">
                Tu cuenta ha sido activada correctamente.
                <br />
                Serás redirigido al sistema...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">
            Establece tu contraseña
          </CardTitle>
          <CardDescription>
            Bienvenido a {branding.productName}
            {userEmail && (
              <span className="block mt-1 font-medium">{userEmail}</span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Nueva Contraseña</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  required
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirma tu contraseña"
                required
                disabled={loading}
              />
            </div>

            <div className="bg-muted p-3 rounded-md">
              <p className="text-sm font-medium mb-2">
                La contraseña debe cumplir:
              </p>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li className={password.length >= 8 ? "text-green-600" : ""}>
                  • Mínimo 8 caracteres
                </li>
                <li className={/[A-Z]/.test(password) ? "text-green-600" : ""}>
                  • Al menos una mayúscula
                </li>
                <li className={/[a-z]/.test(password) ? "text-green-600" : ""}>
                  • Al menos una minúscula
                </li>
                <li className={/[0-9]/.test(password) ? "text-green-600" : ""}>
                  • Al menos un número
                </li>
              </ul>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Estableciendo contraseña...
                </>
              ) : (
                "Establecer contraseña"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
