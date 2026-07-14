"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { type ColumnDef } from "@tanstack/react-table";
import { Plus, ArrowLeftRight, Undo2 } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import LoanFormModal from "@/components/loans/LoanFormModal";
import LoanReturnModal from "@/components/loans/LoanReturnModal";
import type { Loan } from "@/types";
import { formatDate } from "@/lib/utils";

/**
 * Page « Prêts » : historique complet des attributions de matériel,
 * avec possibilité d'attribuer un nouveau matériel ou d'enregistrer un retour.
 * Le statut « En retard » est calculé côté client à partir de la date prévue.
 */
export default function LoansPage() {
  const { data: session } = useSession();
  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "GESTIONNAIRE";

  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [returningLoan, setReturningLoan] = useState<Loan | null>(null);

  const loadLoans = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/loans?${params.toString()}`);
    setLoans(await res.json());
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    loadLoans();
  }, [loadLoans]);

  function computedStatus(loan: Loan) {
    if (loan.status === "RETOURNE") return "RETOURNE";
    const isLate = new Date(loan.expectedReturnAt) < new Date();
    return isLate ? "EN_RETARD" : "EN_COURS";
  }

  const columns = useMemo<ColumnDef<Loan, any>[]>(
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
      {
        id: "employee",
        header: "Employé",
        cell: ({ row }) => (
          <p>
            {row.original.employee.firstName} {row.original.employee.lastName}
          </p>
        ),
      },
      { accessorKey: "checkoutDate", header: "Sortie", cell: ({ getValue }) => formatDate(getValue() as string) },
      {
        accessorKey: "expectedReturnAt",
        header: "Retour prévu",
        cell: ({ getValue }) => formatDate(getValue() as string),
      },
      {
        accessorKey: "returnedAt",
        header: "Retour réel",
        cell: ({ getValue }) => (getValue() ? formatDate(getValue() as string) : "—"),
      },
      {
        id: "status",
        header: "Statut",
        cell: ({ row }) => <Badge status={computedStatus(row.original)} />,
      },
      ...(canManage
        ? [
            {
              id: "actions",
              header: "",
              cell: ({ row }: any) =>
                row.original.status === "EN_COURS" ? (
                  <button onClick={() => setReturningLoan(row.original)} className="btn-ghost flex items-center gap-1.5 text-xs">
                    <Undo2 size={14} /> Marquer retourné
                  </button>
                ) : null,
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
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Prêts</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{loans.length} prêt(s) enregistré(s)</p>
        </div>
        {canManage && (
          <button onClick={() => setFormOpen(true)} className="btn-primary">
            <Plus size={16} /> Attribuer un matériel
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field max-w-[180px]">
          <option value="">Tous les statuts</option>
          <option value="EN_COURS">En cours</option>
          <option value="RETOURNE">Retourné</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={loans}
          emptyState={
            <EmptyState icon={ArrowLeftRight} title="Aucun prêt" description="Aucune attribution de matériel enregistrée." />
          }
        />
      )}

      <LoanFormModal open={formOpen} onClose={() => setFormOpen(false)} onSuccess={loadLoans} />

      <LoanReturnModal
        open={!!returningLoan}
        onClose={() => setReturningLoan(null)}
        onSuccess={loadLoans}
        loan={returningLoan}
      />
    </div>
  );
}
