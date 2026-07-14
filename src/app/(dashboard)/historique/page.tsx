"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import RecentActivity from "@/components/dashboard/RecentActivity";
import type { ActivityLog } from "@/types";

const ENTITY_OPTIONS = [
  { value: "", label: "Toutes les entités" },
  { value: "MATERIEL", label: "Matériel" },
  { value: "EMPLOYE", label: "Employés" },
  { value: "CATEGORIE", label: "Catégories" },
  { value: "PRET", label: "Prêts" },
  { value: "MAINTENANCE", label: "Maintenance" },
  { value: "UTILISATEUR", label: "Utilisateurs" },
];

/**
 * Page « Historique » : journal complet et filtrable de toutes les actions
 * effectuées dans l'application (création, modification, suppression,
 * attribution, retour, maintenance, connexion).
 */
export default function HistoriquePage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "100" });
    if (entity) params.set("entity", entity);
    fetch(`/api/activity-logs?${params.toString()}`)
      .then((res) => res.json())
      .then(setLogs)
      .finally(() => setLoading(false));
  }, [entity]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Historique</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Journal complet et automatique de toutes les actions effectuées.
        </p>
      </div>

      <select value={entity} onChange={(e) => setEntity(e.target.value)} className="input-field max-w-[220px]">
        {ENTITY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : logs.length === 0 ? (
        <EmptyState icon={History} title="Aucune activité" description="Aucune action enregistrée pour ce filtre." />
      ) : (
        <RecentActivity items={logs as any} />
      )}
    </div>
  );
}
