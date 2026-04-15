"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Edit, Trash2, UserCheck, UserX } from "lucide-react";
import { EmptyState, Pagination } from "@/components/shared";
import type { User } from "@/types/database";

interface UserListProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (userId: string) => void;
  onActivate: (userId: string) => void;
}

type RoleBadgeStyle = {
  variant: "default" | "secondary" | "outline";
  className?: string;
};

export function UserList({
  users,
  onEdit,
  onDelete,
  onActivate,
}: UserListProps) {
  // Estado de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Calcular paginación
  const totalPages = Math.ceil(users.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = users.slice(startIndex, endIndex);

  // Resetear a página 1 si cambia itemsPerPage
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  // Resetear a página 1 si cambian los usuarios
  useMemo(() => {
    setCurrentPage(1);
  }, [users.length]);

  // Admin en índigo: autoridad sin asociación a error/peligro (destructive)
  const getRoleBadge = (role: string): RoleBadgeStyle => {
    switch (role) {
      case "Administrador":
        return {
          variant: "outline",
          className:
            "border-indigo-200 bg-indigo-100 text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200",
        };
      case "Operador":
        return {
          variant: "outline",
          className:
            "border-fuchsia-200 bg-fuchsia-100 text-fuchsia-900 dark:border-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-200",
        };
      case "Consultor":
        return { variant: "secondary" };
      default:
        return { variant: "outline" };
    }
  };

  if (users.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usuarios (0)</CardTitle>
          <CardDescription>Lista de usuarios del sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="No hay usuarios que mostrar"
            message="Cree un nuevo usuario para comenzar"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Usuarios ({users.length})</CardTitle>
        <CardDescription>Lista de usuarios del sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedUsers.map((user) => {
              const roleBadge = getRoleBadge(user.role);
              return (
                <TableRow key={user.id}>
                  {/* Usuario */}
                  <TableCell>
                    <div className="font-medium">{user.full_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString("es-AR")}
                    </div>
                  </TableCell>

                  {/* Email */}
                  <TableCell>
                    <div className="text-sm">{user.email}</div>
                  </TableCell>

                  {/* Rol */}
                  <TableCell>
                    <Badge variant={roleBadge.variant} className={roleBadge.className}>
                      {user.role}
                    </Badge>
                  </TableCell>

                  {/* Estado */}
                  <TableCell>
                    {user.is_active ? (
                      <Badge className="border-teal-200 bg-teal-100 text-teal-900 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200">
                        <UserCheck className="w-3 h-3 mr-1" />
                        Activo
                      </Badge>
                    ) : (
                      <Badge className="border-orange-200 bg-orange-100 text-orange-900 dark:border-orange-800 dark:bg-orange-950/60 dark:text-orange-200">
                        <UserX className="w-3 h-3 mr-1" />
                        Inactivo
                      </Badge>
                    )}
                  </TableCell>

                  {/* Acciones */}
                  <TableCell className="text-right">
                    <TooltipProvider>
                      <div className="flex justify-end gap-2">
                        {/* Botón Editar */}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onEdit(user)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Editar usuario</p>
                          </TooltipContent>
                        </Tooltip>

                        {/* Botón Activar/Desactivar */}
                        {user.is_active ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onDelete(user.id)}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Desactivar usuario</p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onActivate(user.id)}
                              >
                                <UserCheck className="w-4 h-4 text-teal-600" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Activar usuario</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TooltipProvider>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {/* Paginación */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={users.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          itemLabel="usuarios"
        />
      </CardContent>
    </Card>
  );
}
