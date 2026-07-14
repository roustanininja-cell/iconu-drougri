"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Boxes, FileDown, FileSpreadsheet, FileText } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import SearchInput from "@/components/ui/SearchInput";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import MaterialFormModal from "@/components/materials/MaterialFormModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import type { Material, Category } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { exportMaterialsToPdf, exportMaterialsToExcel, exportMaterialsToCsv } from "@/lib/export";

/**
 * Page « Matériel » : recherche instantanée, filtres par catégorie/état,
 * tableau trié et paginé, création/modification/suppression, export de rapports.
 */
export default function MaterialsPage() {
  const { data: session } = useSession();
  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "GESTIONNAIRE";
  const searchParams = useSearchParams();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deletingMaterial, setDeletingMaterial] = useState<Material | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const loadMaterials = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (categoryFilter) params.set("categoryId", categoryFilter);
    if (statusFilter) params.set("status", statusFilter);
    params.set("pageSize", "200");

    const res = await fetch(`/api/materials?${params.toString()}`);
    const json = await res.json();
    setMaterials(json.items ?? []);
    setLoading(false);
  }, [query, categoryFilter, statusFilter]);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  async function handleDelete() {
    if (!deletingMaterial) return;
    const res = await fetch(`/api/materials/${deletingMaterial.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Matériel supprimé.");
      setDeletingMaterial(null);
      loadMaterials();
    } else {
      toast.error("Échec de la suppression.");
    }
  }

  const columns = useMemo<ColumnDef<Material, any>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Nom",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-100">{row.original.name}</p>
            <p className="text-xs text-slate-400">{row.original.reference}</p>
          </div>
        ),
      },
      { accessorFn: (row) => row.category.name, id: "category", header: "Catégorie" },
      { accessorKey: "brand", header: "Marque", cell: ({ getValue }) => getValue() ?? "—" },
      {
        accessorKey: "status",
        header: "État",
        cell: ({ getValue }) => <Badge status={getValue() as string} />,
      },
      { accessorKey: "location", header: "Localisation", cell: ({ getValue }) => getValue() ?? "—" },
      {
        accessorKey: "value",
        header: "Valeur",
        cell: ({ getValue }) => formatCurrency(getValue() as any),
      },
      {
        accessorKey: "warrantyEnd",
        header: "Garantie",
        cell: ({ getValue }) => formatDate(getValue() as string),
      },
      ...(canManage
        ? [
            {
              id: "actions",
              header: "",
              cell: ({ row }: any) => (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingMaterial(row.original);
                      setFormOpen(true);
                    }}
                    className="btn-ghost h-8 w-8 p-0"
                    aria-label="Modifier"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeletingMaterial(row.original)}
                    className="btn-ghost h-8 w-8 p-0 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    aria-label="Supprimer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ),
            },
          ]
        : []),
    ],
    [canManage]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Matériel</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{materials.length} élément(s) au total</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button onClick={() => setExportMenuOpen((v) => !v)} className="btn-secondary">
              <FileDown size={16} /> Exporter
            </button>
            {exportMenuOpen && (
              <div className="absolute right-0 top-full z-20 mt-2 w-44 animate-fade-in rounded-xl border border-surface-border bg-white py-1.5 shadow-card dark:border-dark-border dark:bg-dark-surface">
                <button
                  onClick={() => {
                    exportMaterialsToPdf(materials as any);
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-white/5"
                >
                  <FileText size={14} /> PDF
                </button>
                <button
                  onClick={() => {
                    exportMaterialsToExcel(materials as any);
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-white/5"
                >
                  <FileSpreadsheet size={14} /> Excel
                </button>
                <button
                  onClick={() => {
                    exportMaterialsToCsv();
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-white/5"
                >
                  <FileDown size={14} /> CSV
                </button>
              </div>
            )}
          </div>

          {canManage && (
            <button
              onClick={() => {
                setEditingMaterial(null);
                setFormOpen(true);
              }}
              className="btn-primary"
            >
              <Plus size={16} /> Ajouter un matériel
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Rechercher par nom, référence, marque..." />

        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field max-w-[180px]">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field max-w-[180px]">
          <option value="">Tous les états</option>
          <option value="DISPONIBLE">Disponible</option>
          <option value="EMPRUNTE">Emprunté</option>
          <option value="EN_MAINTENANCE">En maintenance</option>
          <option value="HORS_SERVICE">Hors service</option>
          <option value="RETIRE">Retiré</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={materials}
          emptyState={
            <EmptyState
              icon={Boxes}
              title="Aucun matériel trouvé"
              description="Essayez d'ajuster votre recherche ou vos filtres."
            />
          }
        />
      )}

      <MaterialFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={loadMaterials}
        categories={categories}
        material={editingMaterial}
      />

      <ConfirmDialog
        open={!!deletingMaterial}
        onClose={() => setDeletingMaterial(null)}
        onConfirm={handleDelete}
        title="Supprimer ce matériel ?"
        description={`Cette action est irréversible. « ${deletingMaterial?.name} » sera définitivement supprimé.`}
      />
    </div>
  );
}
