import {
  BarChart3,
  FileText,
  Package,
  Users,
  DollarSign,
  TrendingUp,
  Settings,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { usePermissions } from "./use-permissions";
import { Permission } from "@/lib/permissions";

export function useMenuItems() {
  const { can } = usePermissions();

  const menuItems = [
    {
      id: "dashboard",
      label: "Panel",
      icon: BarChart3,
      href: "/dashboard",
      permission: "view:dashboard",
    },
    {
      id: "users",
      label: "Usuarios",
      icon: UserCheck,
      href: "/users",
      permission: "view:users",
    },
    {
      id: "clients",
      label: "Clientes",
      icon: UserPlus,
      href: "/clients",
      permission: "view:clients",
    },
    {
      id: "materials",
      label: "Materiales",
      icon: Package,
      href: "/materials",
      permission: "view:materials",
    },
    {
      id: "tickets",
      label: "Boletas",
      icon: FileText,
      href: "/tickets",
      permission: "view:tickets",
    },
    {
      id: "cash",
      label: "Cajas",
      icon: DollarSign,
      href: "/cash",
      permission: "view:cash",
    },
    {
      id: "reports",
      label: "Reportes",
      icon: TrendingUp,
      href: "/reports",
      permission: "view:reports",
    },
    {
      id: "settings",
      label: "Configuración",
      icon: Settings,
      href: "/settings",
      permission: "view:settings",
    },
  ];

  // Filtrar items por permisos del usuario
  return menuItems.filter((item) => can(item.permission as Permission));
}
