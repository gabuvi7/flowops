"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Database, ExternalLink, CheckCircle, AlertCircle } from "lucide-react"
import { isSupabaseConfigured } from "@/lib/supabase"

export function SupabaseStatus() {
  const isConfigured = isSupabaseConfigured()

  if (isConfigured) {
    return (
      <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800 dark:text-green-200">
          Supabase está configurado y listo para usar.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
          <AlertCircle className="h-5 w-5" />
          Configuración de Supabase Pendiente
        </CardTitle>
        <CardDescription className="text-orange-700 dark:text-orange-300">
          El sistema está funcionando con datos locales. Para habilitar la persistencia de datos y autenticación,
          configure Supabase.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-semibold text-orange-800 dark:text-orange-200">Pasos para configurar:</h4>
          <ol className="list-decimal list-inside space-y-1 text-sm text-orange-700 dark:text-orange-300">
            <li>Vaya a Configuración del Proyecto en la esquina superior derecha</li>
            <li>Agregue la integración de Supabase</li>
            <li>Ejecute los scripts SQL proporcionados en la carpeta /scripts</li>
            <li>El sistema se conectará automáticamente</li>
          </ol>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">
              <Database className="h-4 w-4 mr-2" />
              Ir a Supabase
              <ExternalLink className="h-4 w-4 ml-2" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
