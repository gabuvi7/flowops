"use client";

import { useMenuItems } from "@/hooks/use-menu-items";
import { useFastNavigation } from "@/hooks/use-fast-navigation";
import { Package, LogOut, X } from "lucide-react";
import { Button } from "../ui/button";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../auth-provider";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useBranding } from "@/components/i18n/branding-provider";

export function Sidebar({
  sidebarOpen,
  setSidebarOpen,
}: {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}) {
  const { branding } = useBranding();
  const menuItems = useMenuItems();
  const pathname = usePathname();
  const { user } = useAuth();
  const { signOut } = useAuth();
  const router = useRouter();
  const { navigateTo, prefetchRoutes } = useFastNavigation();

  // Estado para tracking inmediato del item activo
  const [activeItem, setActiveItem] = useState(pathname);
  const [isNavigating, setIsNavigating] = useState(false);

  // Actualizar estado activo cuando cambie pathname
  useEffect(() => {
    setActiveItem(pathname);
    setIsNavigating(false);
  }, [pathname]);

  // Prefetch automático de todas las rutas al cargar el sidebar
  useEffect(() => {
    const routes = menuItems.map((item) => item.href);
    prefetchRoutes(routes);
  }, [menuItems, prefetchRoutes]);

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  const handleNavClick = (href: string) => {
    // Navegación optimizada con feedback inmediato
    setIsNavigating(true);
    navigateTo(href, () => {
      setActiveItem(href);
      setSidebarOpen(false);
    });
  };

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transform transition-all duration-300 ease-in-out lg:translate-x-0 flex flex-col",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-sidebar-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <span className="font-bold text-lg text-sidebar-foreground">
                {branding.productName}
              </span>
              <p className="text-xs text-sidebar-foreground/70">
                {branding.appSubtitle}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden hover:bg-muted/50"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Navigation - Scrollable area */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem.startsWith(item.href);

            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start h-11 px-4 transition-all duration-200 cursor-pointer group relative",
                  // Mejor contraste para hover
                  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  isActive &&
                    "bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
                )}
                onClick={() => handleNavClick(item.href)}
              >
                {/* Indicador activo */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary-foreground rounded-r-full" />
                )}

                <Icon
                  className={cn(
                    "w-5 h-5 mr-3 transition-colors duration-200",
                    isActive
                      ? "text-primary-foreground"
                      : "text-sidebar-foreground/65 group-hover:text-sidebar-accent-foreground",
                    isNavigating && activeItem === item.href && "animate-pulse"
                  )}
                />
                <span
                  className={cn(
                    "font-medium transition-all duration-200",
                    isNavigating && activeItem === item.href && "opacity-70"
                  )}
                >
                  {item.label}
                </span>
              </Button>
            );
          })}
        </nav>

        {/* User Profile & Logout - Fixed at bottom */}
        <div className="mt-auto p-4 border-t border-sidebar-border">
          <div className="p-4 bg-sidebar-accent/80 rounded-xl border border-sidebar-border mb-3">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                <span className="text-sm font-semibold text-primary">
                  {user!.full_name.charAt(0)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-sidebar-foreground">
                  {user!.full_name}
                </p>
                <p className="text-xs text-sidebar-foreground/65">{user!.role}</p>
              </div>
            </div>
            <p className="text-xs text-sidebar-foreground/65 truncate">
              {user!.email}
            </p>
          </div>

          <Button
            variant="outline"
            className="w-full border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground cursor-pointer"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </>
  );
}
