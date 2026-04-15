"use client";

import type React from "react";
import {
  useState,
  createContext,
  useContext,
  useCallback,
  useMemo,
} from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Settings, AlertTriangle, Bell, Eye } from "lucide-react";

interface FeatureFlags {
  lowStockAlerts: boolean;
  emailNotifications: boolean;
  dashboardAlerts: boolean;
  inventoryWarnings: boolean;
}

// Crear el contexto primero (antes de usarlo)
const FeatureFlagsContext = createContext<{
  flags: FeatureFlags;
  setFlags: (flags: FeatureFlags) => void;
} | null>(null);

// Provider
export function FeatureFlagsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [flags, setFlags] = useState<FeatureFlags>({
    lowStockAlerts: true,
    emailNotifications: false,
    dashboardAlerts: true,
    inventoryWarnings: true,
  });

  const value = useMemo(() => ({ flags, setFlags }), [flags, setFlags]);

  return (
    <FeatureFlagsContext.Provider value={value}>
      {children}
    </FeatureFlagsContext.Provider>
  );
}

// Hook para usar el contexto
export function useFeatureFlags() {
  const context = useContext(FeatureFlagsContext);
  if (!context) {
    throw new Error("useFeatureFlags must be used within FeatureFlagsProvider");
  }
  return context;
}

// Componente de configuración
export function FeatureFlagsSettings() {
  const { flags, setFlags } = useFeatureFlags();

  const updateFlag = (key: keyof FeatureFlags, value: boolean) => {
    setFlags({ ...flags, [key]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Settings className="w-5 h-5 mr-2" />
          Configuración de Funcionalidades
        </CardTitle>
        <CardDescription>
          Active o desactive funcionalidades específicas del sistema
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2 text-orange-500" />
              Alertas de Stock Bajo
            </Label>
            <p className="text-sm text-muted-foreground">
              Mostrar alertas cuando los materiales estén por debajo del stock
              mínimo
            </p>
          </div>
          <Switch
            checked={flags.lowStockAlerts}
            onCheckedChange={(checked) => updateFlag("lowStockAlerts", checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="flex items-center">
              <Eye className="w-4 h-4 mr-2 text-blue-500" />
              Alertas en el panel
            </Label>
            <p className="text-sm text-muted-foreground">
              Mostrar alertas de stock en el panel principal
            </p>
          </div>
          <Switch
            checked={flags.dashboardAlerts}
            onCheckedChange={(checked) =>
              updateFlag("dashboardAlerts", checked)
            }
          />
        </div>

        {/* <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="flex items-center">
              <Bell className="w-4 h-4 mr-2 text-green-500" />
              Notificaciones por Email
            </Label>
            <p className="text-sm text-muted-foreground">
              Enviar notificaciones por email cuando haya alertas críticas
            </p>
          </div>
          <Switch
            checked={flags.emailNotifications}
            onCheckedChange={(checked) =>
              updateFlag("emailNotifications", checked)
            }
          />
        </div> */}

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2 text-yellow-500" />
              Advertencias de Inventario
            </Label>
            <p className="text-sm text-muted-foreground">
              Mostrar advertencias adicionales en la gestión de materiales
            </p>
          </div>
          <Switch
            checked={flags.inventoryWarnings}
            onCheckedChange={(checked) =>
              updateFlag("inventoryWarnings", checked)
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
