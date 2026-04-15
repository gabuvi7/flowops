/**
 * Hook para verificar permisos del usuario actual
 * Usa el contexto de autenticación para obtener el rol del usuario
 */

import { useAuth } from "@/components/auth-provider";
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  canWrite,
  isReadOnly,
  getRolePermissions,
  type Permission,
} from "@/lib/permissions";

export function usePermissions() {
  const { user } = useAuth();
  const userRole = user?.role;

  return {
    /**
     * Rol del usuario actual
     */
    role: userRole,

    /**
     * Verifica si el usuario tiene un permiso específico
     */
    can: (permission: Permission): boolean => {
      if (!userRole) return false;
      return hasPermission(userRole, permission);
    },

    /**
     * Verifica si el usuario tiene alguno de los permisos especificados
     */
    canAny: (permissions: Permission[]): boolean => {
      if (!userRole) return false;
      return hasAnyPermission(userRole, permissions);
    },

    /**
     * Verifica si el usuario tiene todos los permisos especificados
     */
    canAll: (permissions: Permission[]): boolean => {
      if (!userRole) return false;
      return hasAllPermissions(userRole, permissions);
    },

    /**
     * Verifica si el usuario puede modificar un recurso
     */
    canModify: (resource: string): boolean => {
      if (!userRole) return false;
      return canWrite(userRole, resource);
    },

    /**
     * Verifica si el usuario solo puede leer un recurso
     */
    readOnly: (resource: string): boolean => {
      if (!userRole) return true;
      return isReadOnly(userRole, resource);
    },

    /**
     * Obtiene todos los permisos del usuario
     */
    allPermissions: (): Permission[] => {
      if (!userRole) return [];
      return getRolePermissions(userRole);
    },

    /**
     * Shortcuts para roles comunes
     */
    isAdmin: userRole === "Administrador",
    isOperator: userRole === "Operador",
    isConsultant: userRole === "Consultor",
  };
}

/**
 * Hook para obtener información del usuario y verificar roles
 */
export function useUserRole() {
  const { user } = useAuth();

  return {
    user,
    role: user?.role,
    isAdmin: user?.role === "Administrador",
    isOperator: user?.role === "Operador",
    isConsultant: user?.role === "Consultor",
    isActive: user?.is_active ?? false,
  };
}
