"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useRef } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Loader2, Star } from "lucide-react";

// Schema de validación del formulario
const clientFormSchema = z
  .object({
    clientType: z.enum(["persona_fisica", "persona_juridica"]),
    firstName: z
      .string()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .or(z.literal("")),
    lastName: z
      .string()
      .min(2, "El apellido debe tener al menos 2 caracteres")
      .or(z.literal("")),
    businessName: z
      .string()
      .min(2, "La razón social debe tener al menos 2 caracteres")
      .or(z.literal("")),
    documentType: z.enum(["DNI", "CUIT"]),
    documentNumber: z.string().optional().or(z.literal("")),
    email: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) => {
          if (!val || val === "") return true;
          return z.string().email().safeParse(val).success;
        },
        { message: "Email inválido" }
      ),
    phone: z.string().optional().or(z.literal("")),
    address: z.string().optional().or(z.literal("")),
    isSpecial: z.boolean().default(false),
    commissionPercentage: z
      .union([z.string(), z.number()])
      .transform((val) => {
        if (val === "" || val === null || val === undefined) return 0;
        return typeof val === "string" ? parseFloat(val) || 0 : val;
      })
      .pipe(
        z
          .number()
          .min(0, "La comisión no puede ser negativa")
          .max(100, "La comisión no puede exceder 100%")
      ),
    commissionContactName: z
      .string()
      .max(255, "El nombre no puede exceder 255 caracteres")
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.clientType === "persona_fisica") {
        return (
          data.firstName &&
          data.firstName.length >= 2 &&
          data.lastName &&
          data.lastName.length >= 2
        );
      }
      if (data.clientType === "persona_juridica") {
        return data.businessName && data.businessName.length >= 2;
      }
      return true;
    },
    {
      message: "Complete los campos requeridos según el tipo de cliente",
      path: ["clientType"],
    }
  );

type ClientFormValues = z.infer<typeof clientFormSchema>;

interface Client {
  id: string;
  client_type: "particular" | "empresa";
  first_name: string | null;
  last_name: string | null;
  business_name: string | null;
  person_type: "particular" | "persona_fisica" | "persona_juridica";
  document_type: "DNI" | "CUIT" | null;
  document_number: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  is_special: boolean;
  commission_rate: number;
  commission_contact_name: string | null;
}

interface ClientFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingClient: Client | null;
  onSubmit: (formData: FormData) => void;
  isSubmitting: boolean;
}

export function ClientForm({
  isOpen,
  onOpenChange,
  editingClient,
  onSubmit,
  isSubmitting,
}: ClientFormProps) {
  const previousIsOpenRef = useRef(false);
  const previousEditingClientIdRef = useRef<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    clearErrors,
    watch,
    setValue,
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    mode: "onTouched", // Solo valida después de que el usuario interactúe y deje el campo
    reValidateMode: "onChange", // Después del primer error, revalida mientras escribe
    defaultValues: {
      clientType: "persona_fisica",
      firstName: "",
      lastName: "",
      businessName: "",
      documentType: "DNI",
      documentNumber: "",
      email: "",
      phone: "",
      address: "",
      isSpecial: false,
      commissionPercentage: 0,
      commissionContactName: "",
    },
  });

  // Reset form solo cuando el diálogo se ABRE (no mientras está abierto)
  useEffect(() => {
    const hasJustOpened = isOpen && !previousIsOpenRef.current;
    const editingClientChanged =
      editingClient?.id !== previousEditingClientIdRef.current;

    if (hasJustOpened || (isOpen && editingClientChanged)) {
      clearErrors(); // Limpiar errores al abrir el diálogo
      if (editingClient) {
        // Usar los nuevos campos de la base de datos
        const isPersonaJuridica =
          editingClient.person_type === "persona_juridica";

        reset({
          clientType: isPersonaJuridica ? "persona_juridica" : "persona_fisica",
          firstName: editingClient.first_name || "",
          lastName: editingClient.last_name || "",
          businessName: editingClient.business_name || "",
          documentType: editingClient.document_type || "DNI",
          documentNumber: editingClient.document_number || "",
          email: editingClient.email || "",
          phone: editingClient.phone || "",
          address: editingClient.address || "",
          isSpecial: editingClient.is_special,
          commissionPercentage: editingClient.commission_rate,
          commissionContactName: editingClient.commission_contact_name || "",
        });
        previousEditingClientIdRef.current = editingClient.id;
      } else {
        reset({
          clientType: "persona_fisica",
          firstName: "",
          lastName: "",
          businessName: "",
          documentType: "DNI",
          documentNumber: "",
          email: "",
          phone: "",
          address: "",
          isSpecial: false,
          commissionPercentage: 0,
          commissionContactName: "",
        });
        previousEditingClientIdRef.current = null;
      }
    }

    previousIsOpenRef.current = isOpen;
  }, [isOpen, editingClient, reset, clearErrors]);

  // Efecto para cambiar automáticamente el tipo de documento
  const clientType = watch("clientType");
  useEffect(() => {
    if (clientType === "persona_juridica") {
      setValue("documentType", "CUIT");
    }
  }, [clientType, setValue]);

  const onFormSubmit = (data: ClientFormValues) => {
    // Convert form data to FormData for compatibility with existing onSubmit
    const formData = new FormData();

    // Agregar campos según el tipo de cliente
    if (data.clientType === "persona_fisica") {
      formData.append("firstName", data.firstName || "");
      formData.append("lastName", data.lastName || "");
      formData.append("businessName", ""); // Vacío para persona física
    } else {
      formData.append("firstName", ""); // Vacío para persona jurídica
      formData.append("lastName", ""); // Vacío para persona jurídica
      formData.append("businessName", data.businessName || "");
    }

    formData.append("documentType", data.documentType);
    formData.append("documentNumber", data.documentNumber || "");
    formData.append("email", data.email || "");
    formData.append("phone", data.phone || "");
    formData.append("address", data.address || "");
    // El checkbox debe enviar "on" cuando está marcado, o no enviarse
    if (data.isSpecial) {
      formData.append("isSpecial", "on");
    }
    formData.append("commissionPercentage", String(data.commissionPercentage));
    formData.append("commissionContactName", data.commissionContactName || "");
    onSubmit(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild></DialogTrigger>
      <DialogContent
        key={editingClient?.id || "new"}
        className="sm:max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>
            {editingClient ? "Editar Cliente" : "Nuevo Cliente"}
          </DialogTitle>
          <DialogDescription>
            {editingClient
              ? "Modifique los datos del cliente"
              : "Complete los datos del nuevo cliente"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Tipo de Cliente */}
          <div className="space-y-2">
            <Label htmlFor="clientType">Tipo de Cliente *</Label>
            <Controller
              name="clientType"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione el tipo de cliente">
                      {field.value === "persona_fisica" && (
                        <div className="flex items-center gap-2">
                          <span>👤</span>
                          <span>Persona Física</span>
                        </div>
                      )}
                      {field.value === "persona_juridica" && (
                        <div className="flex items-center gap-2">
                          <span>🏢</span>
                          <span>Persona Jurídica</span>
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="persona_fisica">
                      <div className="flex items-center gap-2">
                        <span>👤</span>
                        <span>Persona Física</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="persona_juridica">
                      <div className="flex items-center gap-2">
                        <span>🏢</span>
                        <span>Persona Jurídica</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.clientType && (
              <p className="text-sm text-red-500">
                {errors.clientType.message}
              </p>
            )}
          </div>

          {/* Campos dinámicos según el tipo */}
          <Controller
            name="clientType"
            control={control}
            render={({ field }) => (
              <>
                {field.value === "persona_fisica" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Nombre *</Label>
                      <Input id="firstName" {...register("firstName")} />
                      {errors.firstName && (
                        <p className="text-sm text-red-500">
                          {errors.firstName.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">Apellido *</Label>
                      <Input id="lastName" {...register("lastName")} />
                      {errors.lastName && (
                        <p className="text-sm text-red-500">
                          {errors.lastName.message}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {field.value === "persona_juridica" && (
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Razón Social *</Label>
                    <Input
                      id="businessName"
                      {...register("businessName")}
                      placeholder="Nombre de la empresa"
                    />
                    {errors.businessName && (
                      <p className="text-sm text-red-500">
                        {errors.businessName.message}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          />

          {/* Documento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="documentType">Tipo de Documento</Label>
              <Controller
                name="clientType"
                control={control}
                render={({ field: clientTypeField }) => (
                  <Controller
                    name="documentType"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={clientTypeField.value === "persona_juridica"}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DNI">DNI</SelectItem>
                          <SelectItem value="CUIT">CUIT</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
              />
              <p className="text-xs text-muted-foreground">
                {watch("clientType") === "persona_juridica"
                  ? "Las personas jurídicas solo pueden tener CUIT"
                  : "Seleccione DNI o CUIT"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="documentNumber">Número de Documento</Label>
              <Input
                id="documentNumber"
                {...register("documentNumber")}
                onChange={(e) => {
                  let value = e.target.value;

                  // Solo permitir números
                  value = value.replace(/[^0-9]/g, "");

                  // Obtener el tipo de documento seleccionado
                  const documentType = watch("documentType");

                  // Limitar según el tipo de documento
                  if (documentType === "DNI") {
                    // Para DNI, máximo 8 dígitos
                    if (value.length > 8) {
                      value = value.slice(0, 8);
                    }
                  } else if (documentType === "CUIT") {
                    // Para CUIT, máximo 11 dígitos
                    if (value.length > 11) {
                      value = value.slice(0, 11);
                    }
                  }

                  // Actualizar el valor del input
                  e.target.value = value;

                  // Solo formatear como CUIT si es tipo CUIT y tiene 11 dígitos
                  if (documentType === "CUIT" && value.length === 11) {
                    const formatted = `${value.slice(0, 2)}-${value.slice(
                      2,
                      10
                    )}-${value.slice(10)}`;
                    setValue("documentNumber", formatted, {
                      shouldValidate: true,
                    });
                  } else {
                    // Actualizar el valor sin formatear
                    setValue("documentNumber", value, {
                      shouldValidate: true,
                    });
                  }
                }}
                placeholder="Ej: 12345678 (DNI) o 20123456789 (CUIT)"
              />
            </div>
          </div>

          {/* Email y Teléfono */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" type="tel" {...register("phone")} />
            </div>
          </div>

          {/* Dirección */}
          <div className="space-y-2">
            <Label htmlFor="address">Dirección</Label>
            <Input id="address" {...register("address")} />
          </div>

          {/* Cliente Especial */}
          <div className="flex items-center space-x-2 p-4 bg-muted/50 rounded-lg">
            <Controller
              name="isSpecial"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="isSpecial"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <div className="flex-1">
              <Label
                htmlFor="isSpecial"
                className="flex items-center gap-2 cursor-pointer"
              >
                <Star className="w-4 h-4 text-yellow-500" />
                Cliente Especial (con comisión diferenciada)
              </Label>
            </div>
          </div>

          {/* Comisión (si es especial) */}
          {watch("isSpecial") && (
            <div className="space-y-4 p-4 border border-yellow-200 dark:border-yellow-800 rounded-lg bg-yellow-50/50 dark:bg-yellow-950/20">
              <div className="space-y-2">
                <Label htmlFor="commissionPercentage">
                  Porcentaje de Comisión (%)
                </Label>
                <Input
                  id="commissionPercentage"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  placeholder="0"
                  {...register("commissionPercentage")}
                />
                {errors.commissionPercentage && (
                  <p className="text-sm text-red-500">
                    {errors.commissionPercentage.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="commissionContactName">
                  Nombre del Comisionista
                </Label>
                <Input
                  id="commissionContactName"
                  placeholder="Nombre de la persona que cobra la comisión (opcional)"
                  {...register("commissionContactName")}
                />
                <p className="text-xs text-muted-foreground">
                  Si no se indica, figurará como &quot;Comisionista&quot; en los movimientos de caja
                </p>
              </div>
            </div>
          )}

          {/* Botones */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {editingClient ? "Actualizando..." : "Creando..."}
                </>
              ) : editingClient ? (
                "Actualizar Cliente"
              ) : (
                "Crear Cliente"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
