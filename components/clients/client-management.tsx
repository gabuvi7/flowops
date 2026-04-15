"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { LoadingState, ConfirmDialog } from "@/components/shared";
import { usePermissions } from "@/hooks/use-permissions";
import type { Database } from "@/types/database";
import { getClientDisplayName } from "@/lib/utils";

// React Query hooks
import {
  useClientsQuery,
  useAllClientsQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
  useReactivateClientMutation,
} from "@/hooks/queries/use-clients-query";

type Client = Database["public"]["Tables"]["clients"]["Row"];

// Componentes modulares
import { ClientFilters } from "./client-filters";
import { ClientSummary } from "./client-summary";
import { ClientList } from "./client-list";
import { ClientForm } from "./client-form";

export function ClientManagement() {
  // Permisos
  const { can } = usePermissions();

  // React Query hooks
  const { data: clients = [], isLoading } = useClientsQuery() as {
    data: Client[];
    isLoading: boolean;
  };
  const { data: allClients = [], isLoading: isLoadingAll } =
    useAllClientsQuery() as {
      data: Client[];
      isLoading: boolean;
    };
  const createClientMutation = useCreateClientMutation();
  const updateClientMutation = useUpdateClientMutation();
  const deleteClientMutation = useDeleteClientMutation();
  const reactivateClientMutation = useReactivateClientMutation();

  // Estado local
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<
    "all" | "particular" | "business" | "special"
  >("all");
  const [showDeleted, setShowDeleted] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);

  // Filtrar clientes
  const filteredClients = useMemo(() => {
    const clientList = showDeleted ? allClients : clients;
    return clientList.filter((client: Client) => {
      // Filtro de búsqueda
      const clientName = getClientDisplayName(client);
      const matchesSearch =
        clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.document_number?.includes(searchTerm);

      // Filtro de tipo
      let matchesType = true;
      if (filterType === "particular") {
        matchesType = client.client_type === "particular";
      } else if (filterType === "business") {
        matchesType = client.client_type === "empresa";
      } else if (filterType === "special") {
        matchesType = client.is_special === true;
      }

      return matchesSearch && matchesType;
    });
  }, [clients, allClients, searchTerm, filterType, showDeleted]);

  // Calcular estadísticas
  const stats = useMemo(() => {
    const totalClients = filteredClients.length;
    const totalParticulares = filteredClients.filter(
      (c: Client) => c.client_type === "particular"
    ).length;
    const totalEmpresas = filteredClients.filter(
      (c: Client) => c.client_type === "empresa"
    ).length;
    const specialClients = filteredClients.filter(
      (c: Client) => c.is_special
    ).length;

    const totalDebtARS = filteredClients.reduce(
      (sum: number, c: Client) => sum + (c.current_account_balance_ars || 0),
      0
    );

    const totalDebtUSD = filteredClients.reduce(
      (sum: number, c: Client) => sum + (c.current_account_balance_usd || 0),
      0
    );

    return {
      totalClients,
      totalParticulares,
      totalEmpresas,
      specialClients,
      totalDebtARS,
      totalDebtUSD,
    };
  }, [filteredClients]);

  // Handlers
  const handleNewClientClick = () => {
    setEditingClient(null);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (formData: FormData) => {
    const isSpecial = formData.get("isSpecial") === "on";
    const businessName = formData.get("businessName") as string;
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const hasBusinessName = !!businessName && businessName.trim() !== "";
    const hasPersonName =
      !!firstName &&
      !!lastName &&
      firstName.trim() !== "" &&
      lastName.trim() !== "";

    // Determinar el tipo de persona
    const personType: "persona_fisica" | "persona_juridica" = hasBusinessName
      ? "persona_juridica"
      : "persona_fisica";

    const clientData = {
      client_type: "empresa" as const, // Siempre "empresa" porque viene del formulario (cliente identificado)
      first_name: hasPersonName ? firstName : "",
      last_name: hasPersonName ? lastName : "",
      business_name: hasBusinessName ? businessName : "",
      person_type: personType,
      document_type: (formData.get("documentType") as "DNI" | "CUIT") || null,
      document_number: (formData.get("documentNumber") as string) || "",
      email: (formData.get("email") as string) || "",
      phone: (formData.get("phone") as string) || "",
      address: (formData.get("address") as string) || "",
      is_special: isSpecial,
      commission_rate: isSpecial
        ? Number(formData.get("commissionPercentage"))
        : 0,
      commission_contact_name: isSpecial
        ? (formData.get("commissionContactName") as string) || null
        : null,
      current_account_balance_ars: 0,
      current_account_balance_usd: 0,
      is_active: true,
    };

    if (editingClient) {
      await updateClientMutation.mutateAsync({
        id: editingClient.id,
        updates: clientData,
      });
    } else {
      await createClientMutation.mutateAsync(clientData);
    }

    setIsDialogOpen(false);
    setEditingClient(null);
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setIsDialogOpen(true);
  };

  const handleDelete = (clientId: string) => {
    setClientToDelete(clientId);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (clientToDelete) {
      deleteClientMutation.mutate(clientToDelete);
      setClientToDelete(null);
    }
  };

  const handleReactivateClient = (clientId: string) => {
    reactivateClientMutation.mutate(clientId);
  };

  // Estados de carga
  if (isLoading) {
    return <LoadingState message="Cargando clientes..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Clientes</h2>
          <p className="text-muted-foreground">
            Administre la información de sus clientes
          </p>
        </div>
        {can("create:clients") && (
          <>
            <Button onClick={handleNewClientClick} className="cursor-pointer">
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Cliente
            </Button>
            <ClientForm
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              editingClient={editingClient}
              onSubmit={handleSubmit}
              isSubmitting={
                createClientMutation.isPending || updateClientMutation.isPending
              }
            />
          </>
        )}
      </div>

      {/* Resumen de estadísticas */}
      <ClientSummary
        totalClients={stats.totalClients}
        totalParticulares={stats.totalParticulares}
        totalEmpresas={stats.totalEmpresas}
        specialClients={stats.specialClients}
        totalDebtARS={stats.totalDebtARS}
        totalDebtUSD={stats.totalDebtUSD}
        canViewFinancials={can("view:clients:financials")}
      />

      {/* Filtros y Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Listado de Clientes</CardTitle>
          <CardDescription>
            Lista de todos los clientes ({filteredClients.length} resultados)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filtros */}
          <ClientFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterType={filterType}
            onTypeChange={setFilterType}
            showDeleted={showDeleted}
            onShowDeletedChange={setShowDeleted}
            canViewDeleted={can("delete:clients")}
          />

          {/* Lista de clientes */}
          <ClientList
            clients={filteredClients}
            canEdit={can("update:clients")}
            canDelete={can("delete:clients")}
            canViewFinancials={can("view:clients:financials")}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onReactivate={handleReactivateClient}
          />
        </CardContent>
      </Card>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Eliminar Cliente"
        description="¿Está seguro de que desea eliminar este cliente? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
