import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  DISPONIBLE: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  EMPRUNTE: "bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400",
  EN_MAINTENANCE: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  HORS_SERVICE: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400",
  RETIRE: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400",
  EN_COURS: "bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400",
  RETOURNE: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  EN_RETARD: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400",
  PLANIFIEE: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  TERMINEE: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  ANNULEE: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400",
};

const STATUS_LABELS: Record<string, string> = {
  DISPONIBLE: "Disponible",
  EMPRUNTE: "Emprunté",
  EN_MAINTENANCE: "En maintenance",
  HORS_SERVICE: "Hors service",
  RETIRE: "Retiré",
  EN_COURS: "En cours",
  RETOURNE: "Retourné",
  EN_RETARD: "En retard",
  PLANIFIEE: "Planifiée",
  TERMINEE: "Terminée",
  ANNULEE: "Annulée",
};

/** Pastille de statut colorée (matériel, prêt, maintenance). */
export default function Badge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600"
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
