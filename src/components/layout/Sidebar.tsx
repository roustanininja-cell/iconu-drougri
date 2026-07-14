"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Boxes,
  Users,
  ArrowLeftRight,
  Wrench,
  Tags,
  History,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard, roles: ["ADMIN", "GESTIONNAIRE", "EMPLOYE"] },
  { href: "/materiels", label: "Matériel", icon: Boxes, roles: ["ADMIN", "GESTIONNAIRE", "EMPLOYE"] },
  { href: "/categories", label: "Catégories", icon: Tags, roles: ["ADMIN", "GESTIONNAIRE"] },
  { href: "/employes", label: "Employés", icon: Users, roles: ["ADMIN", "GESTIONNAIRE"] },
  { href: "/prets", label: "Prêts", icon: ArrowLeftRight, roles: ["ADMIN", "GESTIONNAIRE", "EMPLOYE"] },
  { href: "/maintenance", label: "Maintenance", icon: Wrench, roles: ["ADMIN", "GESTIONNAIRE"] },
  { href: "/historique", label: "Historique", icon: History, roles: ["ADMIN", "GESTIONNAIRE"] },
  { href: "/utilisateurs", label: "Utilisateurs", icon: ShieldCheck, roles: ["ADMIN"] },
];

export default function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role ?? "EMPLOYE";

  const items = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <>
      {/* Overlay mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={onClose} aria-hidden />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-surface-border bg-white transition-transform dark:border-dark-border dark:bg-dark-surface lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">
              <Boxes size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-slate-900 dark:text-white">ICONU Drougri</p>
              <p className="text-xs leading-tight text-slate-400">Gestion de matériel</p>
            </div>
          </Link>
          <button onClick={onClose} className="text-slate-400 lg:hidden" aria-label="Fermer le menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {items.map((item) => {
            const active = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400"
                    : "text-slate-600 hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-white/5"
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-surface-border px-4 py-4 text-xs text-slate-400 dark:border-dark-border">
          © {new Date().getFullYear()} ICONU Drougri
        </div>
      </aside>
    </>
  );
}
