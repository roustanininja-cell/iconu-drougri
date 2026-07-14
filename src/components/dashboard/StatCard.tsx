import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Carte statistique du dashboard (total, disponible, emprunté, maintenance...). */
export default function StatCard({
  label,
  value,
  icon: Icon,
  accent = "primary",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: "primary" | "emerald" | "amber" | "slate";
}) {
  const accentStyles: Record<string, string> = {
    primary: "bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    slate: "bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300",
  };

  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", accentStyles[accent])}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}
