import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { EyeOff } from "lucide-react";

interface ConsultantAlertProps {
  role: string;
}

export function ConsultantAlert({ role }: ConsultantAlertProps) {
  return (
    <Alert className="border-amber-200/80 bg-amber-50/40 text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-50 [&>svg]:text-amber-700 dark:[&>svg]:text-amber-400">
      <EyeOff className="h-4 w-4 shrink-0" aria-hidden />
      <AlertTitle className="text-amber-950 dark:text-amber-50">
        Acceso limitado
      </AlertTitle>
      <AlertDescription className="text-amber-900/90 dark:text-amber-100/90">
        Como <strong className="font-semibold">{role}</strong>, tienes acceso
        de solo lectura a la información básica del sistema.
      </AlertDescription>
    </Alert>
  );
}
