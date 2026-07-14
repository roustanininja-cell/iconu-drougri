"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { type ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Plus, Wrench } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import MaintenanceFormModal from "@/components/maintenance/MaintenanceFormModal";
import type { Maintenance } from "@/types";
import { formatDate, formatCurrency } from "@/lib/utils";

const STATUS_OPTIONS = ["PLANIFIEE", "EN_COURS", "TERMINEE", "ANNULEE"];

/**
 * Page « Maintenance » : historique des pannes/réparations, avec coût,
 * technicien assigné et changement de statut (remet le matériel disponible
 * automatiquement lorsqu'une opération est marquée « Terminée »).
 */
export default function MaintenancePage() {
  const { data: session } = useSession();
  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "GESTIONNAIRE";

  const [items, setItems] = useState<Maintenance[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const loadMaintenance = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/maintenance");
    setItems(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMaintenance();
  }, [loadMaintenance]);

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/maintenance/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success("Statut mis à jour.");
      loadMaintenance();
    } else {
      toast.error("Échec de la mise à jour.");
    }
  }

  const columns = useMemo<ColumnDef<Maintenance, any>[]>(
    () => [
      {
        id: "material",
        header: "Matériel",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-slate-800 dark:text-slate-100">{row.original.material.name}</p>
            <p className="text-xs text-slate-400">{row.original.material.reference}</p>
          </div>
        ),
      },
      { accessorKey: "issue", header: "Panne / motif", cell: ({ getValue }) => <span className="line-clamp-2 max-w-xs">{getValue() as string}</span> },
      { accessorKey: "technician", header: "Technicien", cell: ({ getValue }) => getValue() ?? "—" },
      {
        accessorKey: "plannedDate",
        header: "Date planifiée",
        cell: ({ getValue }) => (getValue() ? formatDate(getValue() as string) : "—"),
      },
      { accessorKey: "cost", header: "Coût", cell: ({ getValue }) => formatCurrency(getValue() as any) },
      {
        id: "status",
        header: "Statut",
        cell: ({ row }) =>
          canManage ? (
            <select
              value={row.original.status}
              onChange={(e) => updateStatus(row.original.id, e.target.value)}
              className="rounded-lg border border-surface-border bg-white px-2 py-1 text-xs dark:border-dark-border dark:bg-dark-surface"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          ) : (
            <Badge status={row.original.status} />
          ),
      },
    ],
    [canManage]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Maintenance</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{items.length} opération(s) enregistrée(s)</p>
        </div>
        {canManage && (
          <button onClick={() => setFormOpen(true)} className="btn-primary">
            <Plus size={16} /> Déclarer une panne
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={items}
          emptyState={
            <EmptyState icon={Wrench} title="Aucune maintenance" description="Aucune panne ni opération planifiée." />
          }
        />
      )}

      <MaintenanceFormModal open={formOpen} onClose={() => setFormOpen(false)} onSuccess={loadMaintenance} />
    </div>
  );
}
