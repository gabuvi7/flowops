"use client";

import type React from "react";

import { useState } from "react";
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Package,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  Mail,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import {
  getAuthErrorPresentation,
  type AuthErrorPresentation,
} from "@/lib/auth-error-messages";
import { EMAIL_FORMAT_MESSAGE, requiredEmailSchema } from "@/lib/validations/email";
import { useBranding } from "@/components/i18n/branding-provider";

function AuthErrorBanner({ presentation }: { presentation: AuthErrorPresentation }) {
  return (
    <Alert
      variant="destructive"
      className="border-destructive/25 bg-destructive/[0.06] shadow-sm"
    >
      <AlertCircle className="text-destructive" />
      <AlertTitle className="text-destructive">{presentation.title}</AlertTitle>
      {presentation.description && (
        <AlertDescription className="text-destructive/90">
          {presentation.description}
        </AlertDescription>
      )}
    </Alert>
  );
}

export function LoginForm() {
  const { branding } = useBranding();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signInError, setSignInError] = useState<unknown>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const { signIn } = useAuth();

  if (showForgotPassword) {
    return (
      <ForgotPasswordForm
        onBackToLogin={() => setShowForgotPassword(false)}
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);

    const parsed = requiredEmailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? EMAIL_FORMAT_MESSAGE);
      return;
    }
    setEmailError(null);

    setLoading(true);

    const { error } = await signIn(parsed.data, password);

    if (error) {
      setSignInError(error);
    }

    setLoading(false);
  };

  const signInPresentation =
    signInError != null
      ? getAuthErrorPresentation(signInError, "signIn")
      : null;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">{branding.productName}</CardTitle>
          <CardDescription>{branding.appSubtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit}>
            <div className="space-y-4">
              {signInPresentation && (
                <AuthErrorBanner presentation={signInPresentation} />
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={branding.emailPlaceholder}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError(null);
                  }}
                  required
                  disabled={loading}
                  aria-invalid={emailError ? true : undefined}
                  className={emailError ? "border-destructive" : undefined}
                />
                {emailError && (
                  <p className="text-sm text-destructive">{emailError}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Iniciar Sesión
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setShowForgotPassword(true)}
                  disabled={loading}
                  className="text-sm"
                >
                  ¿Olvidaste tu contraseña?
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

interface ForgotPasswordFormProps {
  onBackToLogin?: () => void;
}

export function ForgotPasswordForm({
  onBackToLogin,
}: ForgotPasswordFormProps = {}) {
  const { branding } = useBranding();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetError, setResetError] = useState<unknown>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const { resetPassword } = useAuth();

  const handleSendRecoveryLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    const parsed = requiredEmailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? EMAIL_FORMAT_MESSAGE);
      return;
    }
    setEmailError(null);

    setLoading(true);

    const { error } = await resetPassword(parsed.data);

    if (error) {
      setResetError(error);
    } else {
      setEmailSent(true);
    }

    setLoading(false);
  };

  const resetPresentation =
    resetError != null
      ? getAuthErrorPresentation(resetError, "resetPassword")
      : null;

  if (emailSent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <Mail className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">
              Revisa tu Email
            </CardTitle>
            <CardDescription>
              Te enviamos un enlace de recuperación a {email}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Haz clic en el enlace del email para restablecer tu contraseña.
              Si no lo encuentras, revisa tu carpeta de spam.
            </p>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setEmailSent(false);
                setResetError(null);
                setEmailError(null);
              }}
            >
              Reenviar enlace
            </Button>

            {onBackToLogin && (
              <div className="text-center">
                <Button
                  type="button"
                  variant="link"
                  onClick={onBackToLogin}
                  className="text-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Volver al Login
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">
            Recuperar Contraseña
          </CardTitle>
          <CardDescription>
            Ingresa tu email y te enviaremos un enlace para restablecer tu
            contraseña
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSendRecoveryLink}>
            <div className="space-y-4">
              {resetPresentation && (
                <AuthErrorBanner presentation={resetPresentation} />
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={branding.emailPlaceholder}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError(null);
                  }}
                  required
                  disabled={loading}
                  autoFocus
                  aria-invalid={emailError ? true : undefined}
                  className={emailError ? "border-destructive" : undefined}
                />
                {emailError && (
                  <p className="text-sm text-destructive">{emailError}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Enviar Enlace de Recuperación
              </Button>

              {onBackToLogin && (
                <div className="text-center">
                  <Button
                    type="button"
                    variant="link"
                    onClick={onBackToLogin}
                    disabled={loading}
                    className="text-sm"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Volver al Login
                  </Button>
                </div>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
