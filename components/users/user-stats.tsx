"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Shield, UserCheck, UserCog, Eye } from "lucide-react";

interface UserStatsProps {
  total: number;
  active: number;
  administrators: number;
  operators: number;
  consultants: number;
}

export function UserStats({
  total,
  active,
  administrators,
  operators,
  consultants,
}: UserStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 overflow-hidden">
      {/* Total Usuarios */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{total}</div>
        </CardContent>
      </Card>

      {/* Usuarios Activos */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Activos</CardTitle>
          <UserCheck className="h-4 w-4 text-teal-600 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-teal-600 truncate">{active}</div>
        </CardContent>
      </Card>

      {/* Administradores */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Administradores</CardTitle>
          <Shield className="h-4 w-4 text-indigo-600 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-indigo-600 truncate">
            {administrators}
          </div>
        </CardContent>
      </Card>

      {/* Operadores */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Operadores</CardTitle>
          <UserCog className="h-4 w-4 text-fuchsia-600 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold text-fuchsia-600 truncate">
            {operators}
          </div>
        </CardContent>
      </Card>

      {/* Consultores */}
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Consultores</CardTitle>
          <Eye className="h-4 w-4 text-purple-600 shrink-0" />
        </CardHeader>
        <CardContent className="min-w-0 overflow-hidden">
          <div className="text-lg xl:text-2xl font-bold truncate">{consultants}</div>
        </CardContent>
      </Card>
    </div>
  );
}
