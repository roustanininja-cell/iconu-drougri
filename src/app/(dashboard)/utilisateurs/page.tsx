"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { type ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Plus, ShieldCheck, ShieldOff } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import UserFormModal from "@/components/users/UserFormModal";
import { formatDate } from "@/lib/utils";

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "GESTIONNAIRE" | "EMPLOYE";
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrateur",
  GESTIONNAIRE: "Gestionnaire",
  EMPLOYE: "Employé",
};

/**
 * Page « Utilisateurs » : gestion des comptes et des rôles applicatifs.
 * Accès strictement réservé au rôle ADMIN (également imposé côté API).
 */
export default function UsersPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/users");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAdmin) loadUsers();
  }, [isAdmin, loadUsers]);

  async function toggleActive(user: AppUser) {
    const res = await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    if (res.ok) {
      toast.success(user.isActive ? "Compte désactivé." : "Compte réactivé.");
      loadUsers();
    }
  }

  const columns = useMemo<ColumnDef<AppUser, any>[]>(
    () => [
      { accessorKey: "name", header: "Nom" },
      { accessorKey: "email", header: "Email" },
      {
        accessorKey: "role",
        header: "Rôle",
        cell: ({ getValue }) => (
          <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 dark:bg-primary-950/40 dark:text-primary-400">
            {ROLE_LABELS[getValue() as string]}
          </span>
        ),
      },
      {
        accessorKey: "lastLoginAt",
        header: "Dernière connexion",
        cell: ({ getValue }) => (getValue() ? formatDate(getValue() as string) : "Jamais connecté"),
      },
      {
        accessorKey: "isActive",
        header: "Statut",
        cell: ({ getValue }) =>
          getValue() ? (
            <span className="text-xs font-medium text-emerald-600">Actif</span>
          ) : (
            <span className="text-xs font-medium text-slate-400">Désactivé</span>
          ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <button
            onClick={() => toggleActive(row.original)}
            className="btn-ghost flex items-center gap-1.5 text-xs"
          >
            {row.original.isActive ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
            {row.original.isActive ? "Désactiver" : "Réactiver"}
          </button>
        ),
      },
    ],
    []
  );

  if (!isAdmin) {
    return (
      <EmptyState
        icon={ShieldOff}
        title="Accès réservé"
        description="Seuls les administrateurs peuvent gérer les comptes utilisateurs."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Utilisateurs</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Gérez les comptes et les rôles d'accès (Administrateur, Gestionnaire, Employé).
          </p>
        </div>
        <button onClick={() => setFormOpen(true)} className="btn-primary">
          <Plus size={16} /> Ajouter un utilisateur
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={users}
          emptyState={<EmptyState icon={ShieldCheck} title="Aucun utilisateur" description="Créez le premier compte." />}
        />
      )}

      <UserFormModal open={formOpen} onClose={() => setFormOpen(false)} onSuccess={loadUsers} />
    </div>
  );
}
