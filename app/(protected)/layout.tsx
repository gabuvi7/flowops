"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Menu, Loader2 } from "lucide-react";
import { SystemStatusBadge } from "@/components/system-status-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/components/auth-provider";
import { usePermissions } from "@/hooks/use-permissions";
import { FeatureFlagsProvider } from "@/components/feature-flags";
import { Sidebar } from "@/components/Sidebar/sidebar";
import { useMenuItems } from "@/hooks/use-menu-items";
import { Permission } from "@/lib/permissions";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const { can } = usePermissions();
  const pathname = usePathname();
  const router = useRouter();
  const allMenuItems = useMenuItems();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 bg-primary rounded-xl flex items-center justify-center shadow-lg">
            <Package className="w-7 h-7 text-primary-foreground" />
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  const menuItems = allMenuItems.filter(
    (item) => !item.permission || can(item.permission as Permission)
  );

  const currentPage = menuItems.find((item) => pathname.startsWith(item.href));
  const pageTitle = currentPage?.label || "Panel";

  return (
    <FeatureFlagsProvider>
      <div className="min-h-screen bg-background">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Main content */}
        <div className="lg:ml-72">
          {/* Top bar */}
          <header className="bg-card border-b border-border p-4 sticky top-0 z-30">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="w-4 h-4" />
                </Button>
                <h1 className="text-xl font-semibold">{pageTitle}</h1>
              </div>
              <div className="flex items-center space-x-3">
                <ThemeToggle />
                <SystemStatusBadge />
                <Badge variant="outline">{user.role}</Badge>
              </div>
            </div>
          </header>

          <main className="p-6 overflow-hidden">{children}</main>
        </div>
      </div>
    </FeatureFlagsProvider>
  );
}
