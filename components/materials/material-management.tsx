"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Loader2 } from "lucide-react";
import { LoadingState, ConfirmDialog } from "@/components/shared";
import { usePermissions } from "@/hooks/use-permissions";

// React Query hooks
import {
  useMaterialsQuery,
  useCreateMaterialMutation,
  useUpdateMaterialMutation,
  useDeleteMaterialMutation,
  useUpdateStockMutation,
} from "@/hooks/queries/use-materials-query";

// Componentes modulares
import { MaterialFilters } from "./material-filters";
import { MaterialSummary } from "./material-summary";
import { MaterialList } from "./material-list";
import { MaterialForm } from "./material-form";

// Servicios
import { PricingService } from "@/lib/services";
import { requiredNumberFromFormData } from "@/lib/validations/material.schema";

export function MaterialManagement() {
  // Permisos
  const { can } = usePermissions();

  // React Query hooks
  const { data: materials = [], isLoading } = useMaterialsQuery();
  const createMaterialMutation = useCreateMaterialMutation();
  const updateMaterialMutation = useUpdateMaterialMutation();
  const deleteMaterialMutation = useDeleteMaterialMutation();
  const updateStockMutation = useUpdateStockMutation();

  // Estado local
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isStockDialogOpen, setIsStockDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<any>(null);
  const [adjustingStock, setAdjustingStock] = useState<any>(null);
  const [stockAdjustment, setStockAdjustment] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStock, setFilterStock] = useState<
    "all" | "low" | "normal" | "high"
  >("all");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState<string | null>(null);

  // Obtener categorías únicas
  const categories = useMemo(() => {
    return Array.from(
      new Set(materials.map((m) => m.category).filter(Boolean))
    );
  }, [materials]);

  // Filtrar materiales
  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      // Filtro de búsqueda
      const matchesSearch =
        material.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        material.category.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtro de categoría
      const matchesCategory =
        filterCategory === "all" || material.category === filterCategory;

      // Filtro de stock
      let matchesStock = true;
      if (filterStock === "low") {
        matchesStock = material.current_stock <= material.min_stock;
      } else if (filterStock === "normal") {
        matchesStock =
          material.current_stock > material.min_stock &&
          material.current_stock <= material.min_stock * 1.5;
      } else if (filterStock === "high") {
        matchesStock = material.current_stock > material.min_stock * 1.5;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [materials, searchTerm, filterCategory, filterStock]);

  // Calcular estadísticas
  const stats = useMemo(() => {
    const totalMaterials = filteredMaterials.length;
    const lowStockCount = filteredMaterials.filter(
      (m) => m.current_stock <= m.min_stock
    ).length;

    const totalValueARS = filteredMaterials.reduce(
      (sum, m) => sum + m.current_stock * m.avg_purchase_price_ars,
      0
    );

    const totalValueUSD = filteredMaterials.reduce(
      (sum, m) => sum + m.current_stock * m.avg_purchase_price_usd,
      0
    );

    return {
      totalMaterials,
      lowStockCount,
      totalValueARS,
      totalValueUSD,
    };
  }, [filteredMaterials]);

  // Handlers
  const handleNewMaterialClick = () => {
    setEditingMaterial(null);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (formData: FormData) => {
    const materialData = {
      name: formData.get("name") as string,
      category: formData.get("category") as string,
      unit: formData.get("unit") as "kg" | "ton" | "unidad" | "metro",
      current_stock: requiredNumberFromFormData(formData, "currentStock"),
      min_stock: requiredNumberFromFormData(formData, "minStock"),
      avg_purchase_price_ars: Number(formData.get("avgPurchasePriceARS")),
      avg_purchase_price_usd: Number(formData.get("avgPurchasePriceUSD")),
      current_sale_price_ars: Number(formData.get("currentSalePriceARS")),
      current_sale_price_usd: Number(formData.get("currentSalePriceUSD")),
      margin_percentage: 0,
      is_active: true,
    };

    if (editingMaterial) {
      await updateMaterialMutation.mutateAsync({
        id: editingMaterial.id,
        updates: materialData,
      });
    } else {
      await createMaterialMutation.mutateAsync(materialData);
    }

    setIsDialogOpen(false);
    setEditingMaterial(null);
  };

  const handleEdit = (material: any) => {
    setEditingMaterial(material);
    setIsDialogOpen(true);
  };

  const handleDelete = (materialId: string) => {
    setMaterialToDelete(materialId);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (materialToDelete) {
      deleteMaterialMutation.mutate(materialToDelete);
      setMaterialToDelete(null);
    }
  };

  const handleAdjustStock = (material: any) => {
    setAdjustingStock(material);
    setStockAdjustment(0);
    setIsStockDialogOpen(true);
  };

  const handleStockAdjustmentSubmit = async () => {
    if (!adjustingStock) return;

    const newStock = adjustingStock.current_stock + stockAdjustment;

    await updateStockMutation.mutateAsync({
      id: adjustingStock.id,
      newStock: newStock,
    });

    setIsStockDialogOpen(false);
    setAdjustingStock(null);
    setStockAdjustment(0);
  };

  // Estados de carga
  if (isLoading) {
    return <LoadingState message="Cargando materiales..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Materiales</h2>
          <p className="text-muted-foreground">
            Administre su inventario de materiales
          </p>
        </div>
        {can("create:materials") && (
          <MaterialForm
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            editingMaterial={editingMaterial}
            categories={categories}
            onSubmit={handleSubmit}
            isSubmitting={
              createMaterialMutation.isPending ||
              updateMaterialMutation.isPending
            }
          />
        )}
      </div>

      {/* Resumen de estadísticas */}
      <MaterialSummary
        totalMaterials={stats.totalMaterials}
        lowStockCount={stats.lowStockCount}
        totalValueARS={stats.totalValueARS}
        totalValueUSD={stats.totalValueUSD}
        canViewPrices={can("view:materials:prices")}
      />

      {/* Filtros y Tabla */}
      <Card>
        <CardHeader>
          <CardTitle>Inventario de Materiales</CardTitle>
          <CardDescription>
            Lista de todos los materiales ({filteredMaterials.length}{" "}
            resultados)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filtros */}
          <MaterialFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterCategory={filterCategory}
            onCategoryChange={setFilterCategory}
            filterStock={filterStock}
            onStockChange={setFilterStock}
            categories={categories}
          />

          {/* Lista de materiales */}
          <MaterialList
            materials={filteredMaterials}
            canEdit={can("update:materials")}
            canDelete={can("delete:materials")}
            canViewPrices={can("view:materials:prices")}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAdjustStock={handleAdjustStock}
          />
        </CardContent>
      </Card>

      {/* Dialog para ajustar stock */}
      <Dialog open={isStockDialogOpen} onOpenChange={setIsStockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar Stock</DialogTitle>
            <DialogDescription>
              {adjustingStock?.name} - Stock actual:{" "}
              {adjustingStock?.current_stock} {adjustingStock?.unit}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adjustment">
                Ajuste (positivo para aumentar, negativo para disminuir)
              </Label>
              <Input
                id="adjustment"
                type="number"
                step="0.01"
                value={stockAdjustment}
                onChange={(e) =>
                  setStockAdjustment(parseFloat(e.target.value) || 0)
                }
                placeholder="0"
              />
            </div>

            <div className="text-sm text-muted-foreground">
              Nuevo stock:{" "}
              <strong>
                {(adjustingStock?.current_stock || 0) + stockAdjustment}{" "}
                {adjustingStock?.unit}
              </strong>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsStockDialogOpen(false)}
                disabled={updateStockMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleStockAdjustmentSubmit}
                disabled={updateStockMutation.isPending}
              >
                {updateStockMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Ajustando...
                  </>
                ) : (
                  "Confirmar Ajuste"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Eliminar Material"
        description="¿Está seguro de que desea eliminar este material? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="destructive"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
