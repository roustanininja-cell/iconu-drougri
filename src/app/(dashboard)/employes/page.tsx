"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { type ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Users, Mail, Phone } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import SearchInput from "@/components/ui/SearchInput";
import EmptyState from "@/components/ui/EmptyState";
import EmployeeFormModal from "@/components/employees/EmployeeFormModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import type { Employee } from "@/types";

/** Page « Employés » : recherche, CRUD complet, aperçu du nombre de prêts en cours. */
export default function EmployeesPage() {
  const { data: session } = useSession();
  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "GESTIONNAIRE";

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    const res = await fetch(`/api/employees?${params.toString()}`);
    setEmployees(await res.json());
    setLoading(false);
  }, [query]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  async function handleDelete() {
    if (!deletingEmployee) return;
    const res = await fetch(`/api/employees/${deletingEmployee.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Employé supprimé.");
      setDeletingEmployee(null);
      loadEmployees();
    } else {
      toast.error("Échec de la suppression.");
    }
  }

  const columns = useMemo<ColumnDef<Employee, any>[]>(
    () => [
      {
        id: "name",
        header: "Nom",
        accessorFn: (row) => `${row.firstName} ${row.lastName}`,
        cell: ({ row }) => (
          <p className="font-medium text-slate-800 dark:text-slate-100">
            {row.original.firstName} {row.original.lastName}
          </p>
        ),
      },
      { accessorKey: "position", header: "Fonction" },
      { accessorKey: "department", header: "Service" },
      {
        id: "contact",
        header: "Contact",
        cell: ({ row }) => (
          <div className="space-y-0.5 text-xs text-slate-500">
            <p className="flex items-center gap-1.5">
              <Mail size={12} /> {row.original.email}
            </p>
            {row.original.phone && (
              <p className="flex items-center gap-1.5">
                <Phone size={12} /> {row.original.phone}
              </p>
            )}
          </div>
        ),
      },
      {
        id: "loans",
        header: "Prêts en cours",
        cell: ({ row }) => row.original._count?.loans ?? 0,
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
                      setEditingEmployee(row.original);
                      setFormOpen(true);
                    }}
                    className="btn-ghost h-8 w-8 p-0"
                    aria-label="Modifier"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setDeletingEmployee(row.original)}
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
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Employés</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{employees.length} employé(s)</p>
        </div>
        {canManage && (
          <button
            onClick={() => {
              setEditingEmployee(null);
              setFormOpen(true);
            }}
            className="btn-primary"
          >
            <Plus size={16} /> Ajouter un employé
          </button>
        )}
      </div>

      <SearchInput value={query} onChange={setQuery} placeholder="Rechercher un employé..." />

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={employees}
          emptyState={<EmptyState icon={Users} title="Aucun employé" description="Ajoutez votre premier employé." />}
        />
      )}

      <EmployeeFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={loadEmployees}
        employee={editingEmployee}
      />

      <ConfirmDialog
        open={!!deletingEmployee}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={handleDelete}
        title="Supprimer cet employé ?"
        description={`« ${deletingEmployee?.firstName} ${deletingEmployee?.lastName} » sera définitivement supprimé.`}
      />
    </div>
  );
}
