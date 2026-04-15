"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import type { User } from "@/types/database";
import { EMAIL_FORMAT_MESSAGE, requiredEmailSchema } from "@/lib/validations/email";

interface UserFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingUser: User | null;
  onSubmit: (formData: FormData) => Promise<void>;
  isLoading?: boolean;
}

export function UserForm({
  open,
  onOpenChange,
  editingUser,
  onSubmit,
  isLoading = false,
}: UserFormProps) {
  const [role, setRole] = useState<User["role"]>(
    editingUser?.role || "Consultor"
  );
  const [status, setStatus] = useState(
    editingUser?.is_active ? "active" : "inactive"
  );
  const [emailError, setEmailError] = useState<string | null>(null);

  // Selects solo leen editingUser en el primer render; al abrir crear y luego editar,
  // hay que volver a aplicar los datos del usuario (rol, estado activo).
  useEffect(() => {
    if (!open) return;
    setEmailError(null);
    setRole(editingUser?.role ?? "Consultor");
    setStatus(editingUser?.is_active ? "active" : "inactive");
  }, [open, editingUser]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const emailRaw = (formData.get("email") as string) ?? "";
    const parsed = requiredEmailSchema.safeParse(emailRaw);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? EMAIL_FORMAT_MESSAGE);
      return;
    }
    setEmailError(null);
    formData.set("email", parsed.data);

    // Agregar valores de los selects al FormData
    formData.set("role", role);
    formData.set("status", status);

    await onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
          </DialogTitle>
          <DialogDescription>
            {editingUser
              ? "Modifique los datos del usuario"
              : "Complete los datos del nuevo usuario. Se enviará una invitación por email."}
          </DialogDescription>
        </DialogHeader>

        <form
          key={editingUser?.id ?? "new"}
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {/* Nombre Completo */}
          <div className="space-y-2">
            <Label htmlFor="fullName">Nombre Completo *</Label>
            <Input
              id="fullName"
              name="fullName"
              defaultValue={editingUser?.full_name || ""}
              placeholder="Ej: Juan Pérez"
              required
              disabled={isLoading}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={editingUser?.email || ""}
              placeholder="Ej: juan@ejemplo.com"
              required
              disabled={isLoading}
              onChange={() => setEmailError(null)}
              aria-invalid={emailError ? true : undefined}
              className={emailError ? "border-destructive" : undefined}
            />
            {emailError && (
              <p className="text-sm text-destructive">{emailError}</p>
            )}
            {!editingUser && (
              <p className="text-sm text-muted-foreground">
                Se enviará un email de invitación a esta dirección
              </p>
            )}
          </div>

          {/* Rol */}
          <div className="space-y-2">
            <Label htmlFor="role">Rol *</Label>
            <Select
              value={role}
              onValueChange={(v) => setRole(v as User["role"])}
              disabled={isLoading}
            >
              <SelectTrigger id="role">
                <SelectValue placeholder="Seleccione un rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Administrador">Administrador</SelectItem>
                <SelectItem value="Operador">Operador</SelectItem>
                <SelectItem value="Consultor">Consultor</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {role === "Administrador" &&
                "Acceso completo al sistema (lectura/escritura)"}
              {role === "Operador" &&
                "Puede gestionar tickets, materiales y caja"}
              {role === "Consultor" &&
                "Solo puede consultar información (solo lectura)"}
            </p>
          </div>

          {/* Estado (solo al editar) */}
          {editingUser && (
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select
                value={status}
                onValueChange={setStatus}
                disabled={isLoading}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Seleccione un estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Botones */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingUser ? "Guardar Cambios" : "Crear Usuario"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
