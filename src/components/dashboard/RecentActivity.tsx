import { formatDate } from "@/lib/utils";
import { PlusCircle, Pencil, Trash2, ArrowLeftRight, Undo2, Wrench, LogIn } from "lucide-react";

const ACTION_ICONS: Record<string, any> = {
  CREATION: PlusCircle,
  MODIFICATION: Pencil,
  SUPPRESSION: Trash2,
  ATTRIBUTION: ArrowLeftRight,
  RETOUR: Undo2,
  MAINTENANCE: Wrench,
  CONNEXION: LogIn,
};

const ACTION_LABELS: Record<string, string> = {
  CREATION: "a créé",
  MODIFICATION: "a modifié",
  SUPPRESSION: "a supprimé",
  ATTRIBUTION: "a attribué",
  RETOUR: "a enregistré le retour de",
  MAINTENANCE: "a mis à jour la maintenance de",
  CONNEXION: "s'est connecté",
};

/** Flux des dernières activités affiché sur le dashboard. */
export default function RecentActivity({
  items,
}: {
  items: { id: string; action: string; entityName?: string | null; createdAt: string; user?: { name: string } | null }[];
}) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Dernières activités</h3>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">Aucune activité récente.</p>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => {
            const Icon = ACTION_ICONS[item.action] ?? PlusCircle;
            return (
              <li key={item.id} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-slate-500 dark:bg-white/5 dark:text-slate-400">
                  <Icon size={15} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-700 dark:text-slate-200">
                    <span className="font-medium">{item.user?.name ?? "Système"}</span>{" "}
                    {ACTION_LABELS[item.action] ?? item.action}{" "}
                    {item.entityName && <span className="font-medium">{item.entityName}</span>}
                  </p>
                  <p className="text-xs text-slate-400">{formatDate(item.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
