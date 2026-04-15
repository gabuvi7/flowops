"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, ShieldX } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// React Query hooks
import {
  useUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useActivateUserMutation,
} from "@/hooks/queries/use-users-query";

// Permissions
import { usePermissions } from "@/hooks/use-permissions";

// Shared components
import { LoadingState, ErrorState, ConfirmDialog } from "@/components/shared";

// User components
import { UserFilters } from "./user-filters";
import { UserStats } from "./user-stats";
import { UserList } from "./user-list";
import { UserForm } from "./user-form";

import type { User } from "@/types/database";
import { getUserFriendlyMessage } from "@/lib/error-handler";

export function UserManagement() {
  // Permisos
  const { can, role } = usePermissions();

  // React Query hooks
  const { data: users = [], isLoading, isError, error } = useUsersQuery();
  const createUserMutation = useCreateUserMutation();
  const updateUserMutation = useUpdateUserMutation();
  const deleteUserMutation = useDeleteUserMutation();
  const activateUserMutation = useActivateUserMutation();

  // Estado local
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [filterRole, setFilterRole] = useState<
    "all" | "Administrador" | "Operador" | "Consultor"
  >("all");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "inactive"
  >("all");

  // Estado para el diálogo de confirmación
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    userId: string | null;
    action: "delete" | "activate" | null;
  }>({
    open: false,
    userId: null,
    action: null,
  });

  // Crear nuevo usuario
  const handleAddUser = async (formData: FormData) => {
    await createUserMutation.mutateAsync({
      email: formData.get("email") as string,
      full_name: formData.get("fullName") as string,
      role: formData.get("role") as "Administrador" | "Operador" | "Consultor",
    });

    setIsDialogOpen(false);
  };

  // Editar usuario existente
  const handleEditUser = async (formData: FormData) => {
    if (!editingUser) return;

    await updateUserMutation.mutateAsync({
      id: editingUser.id,
      updates: {
        email: formData.get("email") as string,
        full_name: formData.get("fullName") as string,
        role: formData.get("role") as
          | "Administrador"
          | "Operador"
          | "Consultor",
        is_active: formData.get("status") === "active",
      },
    });

    setEditingUser(null);
    setIsDialogOpen(false);
  };

  // Abrir diálogo para eliminar usuario
  const handleDeleteClick = (userId: string) => {
    setConfirmDialog({
      open: true,
      userId,
      action: "delete",
    });
  };

  // Abrir diálogo para activar usuario
  const handleActivateClick = (userId: string) => {
    setConfirmDialog({
      open: true,
      userId,
      action: "activate",
    });
  };

  // Confirmar acción
  const handleConfirmAction = async () => {
    if (!confirmDialog.userId) return;

    if (confirmDialog.action === "delete") {
      await deleteUserMutation.mutateAsync(confirmDialog.userId);
    } else if (confirmDialog.action === "activate") {
      await activateUserMutation.mutateAsync(confirmDialog.userId);
    }

    setConfirmDialog({ open: false, userId: null, action: null });
  };

  // Filtrar usuarios
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesRole = filterRole === "all" || user.role === filterRole;
      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "active" && user.is_active) ||
        (filterStatus === "inactive" && !user.is_active);

      return matchesRole && matchesStatus;
    });
  }, [users, filterRole, filterStatus]);

  // Estadísticas
  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((u) => u.is_active).length,
      administrators: users.filter((u) => u.role === "Administrador").length,
      operators: users.filter((u) => u.role === "Operador").length,
      consultants: users.filter((u) => u.role === "Consultor").length,
    };
  }, [users]);

  // Abrir diálogo para editar
  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setIsDialogOpen(true);
  };

  // Abrir diálogo para crear
  const handleNewUserClick = () => {
    setEditingUser(null);
    setIsDialogOpen(true);
  };

  // Verificar permisos de acceso (solo Administradores)
  if (!can("view:users")) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <ShieldX className="h-4 w-4" />
          <AlertTitle>Acceso Denegado</AlertTitle>
          <AlertDescription>
            Como <strong>{role}</strong>, no tienes permiso para gestionar
            usuarios. Esta sección está restringida solo para Administradores.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return <LoadingState message="Cargando usuarios..." />;
  }

  // Error state
  if (isError) {
    return (
      <ErrorState
        message={getUserFriendlyMessage(error)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Usuarios</h2>
          <p className="text-muted-foreground">
            Administre los usuarios del sistema
          </p>
        </div>
        <Button onClick={handleNewUserClick}>
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Usuario
        </Button>
      </div>

      {/* Estadísticas */}
      <UserStats {...stats} />

      {/* Filtros */}
      <UserFilters
        filterRole={filterRole}
        onRoleChange={setFilterRole}
        filterStatus={filterStatus}
        onStatusChange={setFilterStatus}
      />

      {/* Tabla de usuarios */}
      <UserList
        users={filteredUsers}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        onActivate={handleActivateClick}
      />

      {/* Diálogo de formulario */}
      <UserForm
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingUser={editingUser}
        onSubmit={editingUser ? handleEditUser : handleAddUser}
        isLoading={createUserMutation.isPending || updateUserMutation.isPending}
      />

      {/* Diálogo de confirmación para eliminar */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.action === "delete"}
        onOpenChange={(open) =>
          !open && setConfirmDialog({ open: false, userId: null, action: null })
        }
        title="Desactivar Usuario"
        description="¿Está seguro de que desea desactivar este usuario? No podrá acceder al sistema hasta que lo reactive."
        confirmText="Desactivar"
        variant="destructive"
        onConfirm={handleConfirmAction}
      />

      {/* Diálogo de confirmación para activar */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.action === "activate"}
        onOpenChange={(open) =>
          !open && setConfirmDialog({ open: false, userId: null, action: null })
        }
        title="Activar Usuario"
        description="¿Está seguro de que desea activar este usuario? Podrá acceder nuevamente al sistema."
        confirmText="Activar"
        variant="default"
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
