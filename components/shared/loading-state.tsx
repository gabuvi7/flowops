import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  fullPage?: boolean;
}

export function LoadingState({
  message = "Cargando...",
  size = "md",
  fullPage = false,
}: LoadingStateProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  const containerClasses = fullPage
    ? "flex flex-col items-center justify-center min-h-screen"
    : "flex flex-col items-center justify-center py-12";

  return (
    <div className={containerClasses}>
      <div className="relative">
        {/* Spinner principal */}
        <Loader2 className={`${sizeClasses[size]} animate-spin text-primary`} />
        {/* Círculo de fondo para mejor visibilidad */}
        <div
          className={`absolute inset-0 ${sizeClasses[size]} rounded-full border-2 border-muted opacity-20`}
        />
      </div>
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">
        {message}
      </p>
    </div>
  );
}
