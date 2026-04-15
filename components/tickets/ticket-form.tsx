"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Loader2, Star } from "lucide-react";
import { PricingService } from "@/lib/services";
import { calculateCommission, roundToTwoDecimals } from "@/lib/services/pricing.service";
import { TicketItemsForm, FormMaterial } from "./ticket-items-form";
import { useCreateClientMutation } from "@/hooks/queries/use-clients-query";
import { getClientDisplayName } from "@/lib/utils";

interface Client {
  id: string;
  person_type: "particular" | "persona_fisica" | "persona_juridica";
  first_name?: string | null;
  last_name?: string | null;
  business_name?: string | null;
  current_account_balance_ars: number;
  current_account_balance_usd: number;
  is_special?: boolean;
  commission_rate?: number;
  commission_contact_name?: string | null;
}

interface Material {
  id: string;
  name: string;
  current_sale_price_ars: number;
  current_sale_price_usd: number;
  avg_purchase_price_ars: number;
  avg_purchase_price_usd: number;
  unit: string;
}

interface EditTicketData {
  id: string;
  ticket_number: string;
  ticket_type: "ingreso" | "egreso";
  client_id: string | null;
  currency: "ARS" | "USD";
  total_amount: number;
  notes?: string | null;
  status: string;
  ticket_items?: {
    material_id: string;
    quantity: number;
    unit_price: number;
    discount_percentage: number;
    line_total: number;
    material?: { name: string } | null;
  }[];
}

interface TicketFormProps {
  clients: Client[];
  materials: Material[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (ticketData: any) => void;
  isSubmitting: boolean;
  editTicket?: EditTicketData | null;
}

export function TicketForm({
  clients,
  materials,
  isOpen,
  onOpenChange,
  onSubmit,
  isSubmitting,
  editTicket,
}: TicketFormProps) {
  // Hook para crear cliente
  const createClientMutation = useCreateClientMutation();

  // Estado del formulario principal
  const [ticketType, setTicketType] = useState<"ingreso" | "egreso">("ingreso");
  const [clientId, setClientId] = useState<string>("");
  const [currency, setCurrency] = useState<"ARS" | "USD">("ARS");
  const [notes, setNotes] = useState<string>("");
  const [isPaid, setIsPaid] = useState<boolean>(false);

  // Estado para crear cliente
  const [createClient, setCreateClient] = useState<boolean>(false);
  const [useExistingClient, setUseExistingClient] = useState<boolean>(false);
  const [newClientData, setNewClientData] = useState({
    business_name: "",
    client_type: "empresa" as "particular" | "empresa",
    person_type: "persona_juridica" as
      | "particular"
      | "persona_fisica"
      | "persona_juridica",
    first_name: "",
    last_name: "",
    document_type: null as "DNI" | "CUIT" | null,
    document_number: "",
    phone: "",
    email: "",
    is_special: false,
    commission_rate: 0,
    commission_contact_name: "",
  });

  // Estado de materiales (con descuentos por item)
  const [formMaterials, setFormMaterials] = useState<FormMaterial[]>([
    {
      materialId: "",
      materialName: "",
      quantity: 0,
      unitPrice: 0,
      discountPercentage: 0,
      subtotal: 0,
    },
  ]);

  const isEditMode = !!editTicket;

  // Resetear/inicializar formulario cuando se abre
  useEffect(() => {
    if (isOpen) {
      if (editTicket) {
        setTicketType(editTicket.ticket_type);
        setClientId(editTicket.client_id || "");
        setCurrency(editTicket.currency);
        setNotes(editTicket.notes || "");
        setIsPaid(false);
        setCreateClient(!!editTicket.client_id);
        setUseExistingClient(!!editTicket.client_id);

        if (editTicket.ticket_items && editTicket.ticket_items.length > 0) {
          setFormMaterials(
            editTicket.ticket_items.map((item) => ({
              materialId: item.material_id,
              materialName: item.material?.name || "",
              quantity: item.quantity,
              unitPrice: item.unit_price,
              discountPercentage: item.discount_percentage || 0,
              subtotal: item.line_total,
            }))
          );
        } else {
          setFormMaterials([
            {
              materialId: "",
              materialName: "",
              quantity: 0,
              unitPrice: 0,
              discountPercentage: 0,
              subtotal: 0,
            },
          ]);
        }
      } else {
        setTicketType("ingreso");
        setClientId("");
        setCurrency("ARS");
        setNotes("");
        setIsPaid(false);
        setCreateClient(false);
        setUseExistingClient(false);
        setNewClientData({
          business_name: "",
          client_type: "empresa",
          person_type: "persona_juridica",
          first_name: "",
          last_name: "",
          document_type: null,
          document_number: "",
          phone: "",
          email: "",
          is_special: false,
          commission_rate: 0,
          commission_contact_name: "",
        });
        setFormMaterials([
          {
            materialId: "",
            materialName: "",
            quantity: 0,
            unitPrice: 0,
            discountPercentage: 0,
            subtotal: 0,
          },
        ]);
      }
    }
  }, [isOpen, editTicket]);

  // Agregar material
  const addMaterial = () => {
    setFormMaterials([
      ...formMaterials,
      {
        materialId: "",
        materialName: "",
        quantity: 0,
        unitPrice: 0,
        discountPercentage: 0,
        subtotal: 0,
      },
    ]);
  };

  // Remover material
  const removeMaterial = (index: number) => {
    if (formMaterials.length > 1) {
      setFormMaterials(formMaterials.filter((_, i) => i !== index));
    }
  };

  // Actualizar material
  const updateMaterial = (
    index: number,
    field: keyof FormMaterial,
    value: any
  ) => {
    const updatedMaterials = [...formMaterials];
    const material = materials.find((m) => m.id === value);

    if (field === "materialId" && material) {
      // Auto-completar precio cuando se selecciona un material
      const price =
        currency === "ARS"
          ? ticketType === "ingreso"
            ? material.avg_purchase_price_ars
            : material.current_sale_price_ars
          : ticketType === "ingreso"
          ? material.avg_purchase_price_usd
          : material.current_sale_price_usd;

      updatedMaterials[index].materialId = value;
      updatedMaterials[index].materialName = material.name;
      updatedMaterials[index].unitPrice = price;
    } else {
      (updatedMaterials[index] as any)[field] = value;
    }

    // Recalcular subtotal CON descuento por línea
    const item = updatedMaterials[index];
    const base = item.quantity * item.unitPrice;
    const discountAmount = base * (item.discountPercentage / 100);
    const subtotal = base - discountAmount;
    updatedMaterials[index].subtotal = subtotal;

    setFormMaterials(updatedMaterials);
  };

  // Calcular totales solo con descuentos por línea
  const grossTotal = formMaterials.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const lineDiscountsTotal = formMaterials.reduce((sum, item) => {
    const base = item.quantity * item.unitPrice;
    return sum + base * (item.discountPercentage / 100);
  }, 0);
  const total = formMaterials.reduce((sum, item) => sum + item.subtotal, 0);

  // Obtener cliente seleccionado y verificar si tiene crédito suficiente
  const selectedClient = useMemo(() => {
    if (!clientId) return null;
    return clients.find((c) => c.id === clientId) || null;
  }, [clientId, clients]);

  // Verificar si el cliente tiene crédito suficiente para cubrir la boleta
  // Solo aplica para boletas de VENTA (egreso)
  const clientCreditInfo = useMemo(() => {
    if (!selectedClient || ticketType !== "egreso" || total <= 0) {
      return { hasCredit: false, creditAmount: 0, willUseCredit: false };
    }

    const rawBalance =
      currency === "ARS"
        ? selectedClient.current_account_balance_ars
        : selectedClient.current_account_balance_usd;

    // Asegurar que el balance sea un número (puede ser null/undefined)
    const balance = typeof rawBalance === "number" ? rawBalance : 0;

    // Balance negativo = crédito a favor del cliente
    const hasCredit = balance < 0;
    const creditAmount = hasCredit ? Math.abs(balance) : 0;
    const willUseCredit = hasCredit && creditAmount >= total;

    return { hasCredit, creditAmount, willUseCredit };
  }, [selectedClient, ticketType, total, currency]);

  const commissionInfo = useMemo(() => {
    if (
      !selectedClient ||
      ticketType !== "egreso" ||
      !selectedClient.is_special ||
      !selectedClient.commission_rate ||
      selectedClient.commission_rate <= 0 ||
      total <= 0
    ) {
      return { hasCommission: false, amount: 0, rate: 0, contactName: "" };
    }

    return {
      hasCommission: true,
      amount: roundToTwoDecimals(calculateCommission(total, selectedClient.commission_rate)),
      rate: selectedClient.commission_rate,
      contactName: selectedClient.commission_contact_name || "Comisionista",
    };
  }, [selectedClient, ticketType, total]);

  // Auto-marcar como pagada si el cliente tiene crédito suficiente
  useEffect(() => {
    if (clientCreditInfo.willUseCredit) {
      setIsPaid(true);
    }
  }, [clientCreditInfo.willUseCredit]);

  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let finalClientId = clientId || null;

    if (!isEditMode) {
      // Solo permitir crear cliente en modo creación
      if (createClient && !useExistingClient) {
        if (!newClientData.business_name.trim()) {
          return;
        }

        try {
          const createdClient = await createClientMutation.mutateAsync({
            client_type: "empresa",
            person_type: "persona_juridica",
            business_name: newClientData.business_name.trim(),
            first_name: "",
            last_name: "",
            document_type: newClientData.document_type || null,
            document_number: newClientData.document_number || null,
            phone: newClientData.phone || null,
            email: newClientData.email || null,
            is_special: newClientData.is_special,
            commission_rate: newClientData.commission_rate,
            commission_contact_name: newClientData.commission_contact_name || null,
          });

          finalClientId = createdClient.id;
        } catch (error) {
          return;
        }
      } else if (createClient && useExistingClient) {
        finalClientId = clientId;
      }
    }

    const itemsData = formMaterials
      .filter((item) => item.materialId && item.quantity > 0)
      .map((item) => ({
        material_id: item.materialId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        discount_percentage: item.discountPercentage,
        line_total: item.subtotal,
      }));

    if (isEditMode) {
      const updateData = {
        ticketId: editTicket!.id,
        ticketData: {
          ticket_type: ticketType,
          client_id: finalClientId,
          currency,
          subtotal: total,
          discount_percentage: 0,
          discount_amount: 0,
          total_amount: total,
          notes,
        },
        items: itemsData,
      };
      onSubmit(updateData);
    } else {
      const ticketData = {
        ticket_type: ticketType,
        client_id: finalClientId,
        currency,
        subtotal: total,
        discount_percentage: 0,
        discount_amount: 0,
        total_amount: total,
        status: isPaid ? ("pagada" as const) : ("pendiente" as const),
        payment_date: isPaid ? new Date().toISOString() : null,
        notes,
        items: itemsData,
      };
      onSubmit(ticketData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      {!isEditMode && (
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Boleta
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode
              ? `Editar Boleta ${editTicket!.ticket_number}`
              : "Nueva Boleta"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Modifique los datos de la boleta pendiente"
              : "Complete los datos de la nueva boleta"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Datos básicos */}
          <div className="grid grid-cols-2 gap-3">
            {/* Tipo de Boleta */}
            <div>
              <Label htmlFor="ticketType" className="text-sm mb-1.5">
                Tipo de Boleta *
              </Label>
              <Select
                value={ticketType}
                onValueChange={(value: "ingreso" | "egreso") =>
                  setTicketType(value)
                }
                disabled={isEditMode}
              >
                <SelectTrigger id="ticketType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ingreso">Ingreso (Compra)</SelectItem>
                  <SelectItem value="egreso">Egreso (Venta)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Moneda */}
            <div>
              <Label htmlFor="currency" className="text-sm mb-1.5">
                Moneda *
              </Label>
              <Select
                value={currency}
                onValueChange={(value: "ARS" | "USD") => setCurrency(value)}
              >
                <SelectTrigger id="currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ARS">Pesos (ARS)</SelectItem>
                  <SelectItem value="USD">Dólares (USD)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Cliente con cuenta corriente */}
          <div className="space-y-3 p-3 border border-border rounded-lg bg-muted/20">
            {isEditMode ? (
              <div>
                <Label htmlFor="editClient" className="text-sm mb-1.5">
                  Cliente (opcional)
                </Label>
                <Select
                  value={clientId || "none"}
                  onValueChange={(value) =>
                    setClientId(value === "none" ? "" : value)
                  }
                >
                  <SelectTrigger id="editClient">
                    <SelectValue placeholder="Sin cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin cliente</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {getClientDisplayName(client)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
            <>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="createClient"
                checked={createClient}
                onCheckedChange={(checked) => {
                  setCreateClient(checked as boolean);
                  if (!checked) {
                    setUseExistingClient(false);
                    setClientId("");
                  }
                }}
              />
              <Label
                htmlFor="createClient"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Cliente con cuenta corriente
              </Label>
            </div>

            {createClient && (
              <div className="space-y-4 pt-2">
                {/* Opción: Cliente existente o nuevo */}
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="useExisting"
                      checked={useExistingClient}
                      onCheckedChange={(checked) => {
                        setUseExistingClient(checked as boolean);
                        if (!checked) setClientId("");
                      }}
                    />
                    <Label htmlFor="useExisting" className="cursor-pointer">
                      Usar cliente existente
                    </Label>
                  </div>
                </div>

                {useExistingClient ? (
                  /* Selector de cliente existente */
                  <div>
                    <Label htmlFor="existingClient">Cliente *</Label>
                    <Select
                      value={clientId || undefined}
                      onValueChange={(value) => setClientId(value || "")}
                    >
                      <SelectTrigger id="existingClient">
                        <SelectValue placeholder="Seleccionar cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {getClientDisplayName(client)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  /* Formulario de nuevo cliente */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Razón Social */}
                    <div className="md:col-span-2">
                      <Label htmlFor="businessName">Razón Social / Nombre *</Label>
                      <Input
                        id="businessName"
                        value={newClientData.business_name}
                        onChange={(e) =>
                          setNewClientData({
                            ...newClientData,
                            business_name: e.target.value,
                          })
                        }
                        placeholder="Nombre de la empresa o cliente"
                        required={createClient && !useExistingClient}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Este cliente tendrá cuenta corriente (Empresa)
                      </p>
                    </div>

                    {/* Tipo de documento */}
                    <div>
                      <Label htmlFor="docType">Tipo de Documento</Label>
                      <Select
                        value={newClientData.document_type || "NONE"}
                        onValueChange={(value) =>
                          setNewClientData({
                            ...newClientData,
                            document_type:
                              value === "NONE"
                                ? null
                                : (value as "DNI" | "CUIT"),
                          })
                        }
                      >
                        <SelectTrigger id="docType">
                          <SelectValue placeholder="Opcional" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NONE">Sin documento</SelectItem>
                          <SelectItem value="DNI">DNI</SelectItem>
                          <SelectItem value="CUIT">CUIT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Número de documento */}
                    <div>
                      <Label htmlFor="docNumber">Número de Documento</Label>
                      <Input
                        id="docNumber"
                        value={newClientData.document_number}
                        onChange={(e) =>
                          setNewClientData({
                            ...newClientData,
                            document_number: e.target.value,
                          })
                        }
                        placeholder="Opcional"
                      />
                    </div>

                    {/* Teléfono */}
                    <div>
                      <Label htmlFor="clientPhone">Teléfono</Label>
                      <Input
                        id="clientPhone"
                        value={newClientData.phone}
                        onChange={(e) =>
                          setNewClientData({
                            ...newClientData,
                            phone: e.target.value,
                          })
                        }
                        placeholder="Opcional"
                      />
                    </div>

                    {/* Cliente especial */}
                    <div className="md:col-span-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="isSpecial"
                          checked={newClientData.is_special}
                          onCheckedChange={(checked) =>
                            setNewClientData({
                              ...newClientData,
                              is_special: checked as boolean,
                              commission_rate: checked
                                ? newClientData.commission_rate
                                : 0,
                            })
                          }
                        />
                        <Label htmlFor="isSpecial" className="cursor-pointer">
                          Cliente especial (con comisión)
                        </Label>
                      </div>

                      {newClientData.is_special && (
                        <div className="mt-2 space-y-2">
                          <div>
                            <Label htmlFor="commission">% Comisión</Label>
                            <Input
                              id="commission"
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={newClientData.commission_rate}
                              onChange={(e) =>
                                setNewClientData({
                                  ...newClientData,
                                  commission_rate:
                                    parseFloat(e.target.value) || 0,
                                })
                              }
                            />
                          </div>
                          <div>
                            <Label htmlFor="commissionContact">Comisionista</Label>
                            <Input
                              id="commissionContact"
                              placeholder="Nombre del comisionista (opcional)"
                              value={newClientData.commission_contact_name}
                              onChange={(e) =>
                                setNewClientData({
                                  ...newClientData,
                                  commission_contact_name: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            </>
            )}
          </div>

          {/* Materiales */}
          <TicketItemsForm
            materials={materials}
            formMaterials={formMaterials}
            currency={currency}
            ticketType={ticketType}
            onAddMaterial={addMaterial}
            onRemoveMaterial={removeMaterial}
            onUpdateMaterial={updateMaterial}
          />

          {/* Resumen de totales */}
          <div className="border-t pt-3">
            <div className="space-y-2 max-w-md ml-auto">
              {/* Total Bruto (solo si hay descuentos por línea) */}
              {lineDiscountsTotal > 0 && (
                <>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Total bruto:</span>
                    <span>
                      {PricingService.formatCurrency(grossTotal, currency)}
                    </span>
                  </div>

                  {/* Descuentos por Línea */}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Descuentos:</span>
                    <span className="font-medium text-destructive">
                      -
                      {PricingService.formatCurrency(
                        lineDiscountsTotal,
                        currency
                      )}
                    </span>
                  </div>

                  {/* Separador */}
                  <div className="border-t pt-2 mt-2"></div>
                </>
              )}

              {/* Total Final */}
              <div className="flex justify-between text-lg font-bold">
                <span>TOTAL:</span>
                <span>{PricingService.formatCurrency(total, currency)}</span>
              </div>

              {/* Comisión */}
              {commissionInfo.hasCommission && (
                <>
                  <div className="border-t pt-2 mt-2"></div>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800">
                    <Star className="w-4 h-4 text-yellow-500 shrink-0" />
                    <div className="flex-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Comisión {commissionInfo.rate}% ({commissionInfo.contactName})
                        </span>
                        <span className="font-semibold text-yellow-700 dark:text-yellow-400">
                          {PricingService.formatCurrency(commissionInfo.amount, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Se registrará como egreso de caja al marcar como pagada
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Notas */}
          <div>
            <Label htmlFor="notes" className="text-sm mb-1.5">
              Notas
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas adicionales (opcional)"
              rows={2}
              className="text-sm"
            />
          </div>

          {/* Estado de Pago - solo en modo creación */}
          {!isEditMode && (
          <div className={`p-3 border rounded-lg ${
            clientCreditInfo.willUseCredit 
              ? "border-green-500 bg-green-50 dark:bg-green-950/30" 
              : "border-border bg-muted/20"
          }`}>
            {clientCreditInfo.willUseCredit ? (
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <Label className="text-sm font-medium text-green-700 dark:text-green-400">
                    Se usará el crédito del cliente automáticamente
                  </Label>
                </div>
                <p className="text-xs text-green-600 dark:text-green-500 mt-1.5">
                  El cliente tiene{" "}
                  <strong>
                    {PricingService.formatCurrency(clientCreditInfo.creditAmount, currency)}
                  </strong>{" "}
                  de crédito a favor. La boleta se creará como &quot;Pagada&quot; y se descontará
                  del crédito automáticamente.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isPaid"
                    checked={isPaid}
                    onCheckedChange={(checked) => setIsPaid(checked as boolean)}
                  />
                  <Label
                    htmlFor="isPaid"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Marcar como pagada (pago en efectivo/contado)
                  </Label>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Si NO marca esta opción, la boleta quedará &quot;Pendiente&quot; y el cliente
                  deberá pagarla después.
                </p>
                {clientCreditInfo.hasCredit && !clientCreditInfo.willUseCredit && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1.5">
                    El cliente tiene{" "}
                    <strong>
                      {PricingService.formatCurrency(clientCreditInfo.creditAmount, currency)}
                    </strong>{" "}
                    de crédito, pero no es suficiente para cubrir esta boleta de{" "}
                    <strong>{PricingService.formatCurrency(total, currency)}</strong>.
                    El crédito parcial se aplicará automáticamente.
                  </p>
                )}
              </>
            )}
          </div>
          )}

          {/* Botones */}
          <div className="flex justify-end gap-2 pt-2">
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
                  {isEditMode ? "Guardando..." : "Creando..."}
                </>
              ) : isEditMode ? (
                "Guardar Cambios"
              ) : (
                "Crear Boleta"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
