"use client";

import { useState, useRef, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import { Menu, Search, Bell, Sun, Moon, LogOut, User as UserIcon } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useRouter } from "next/navigation";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrateur",
  GESTIONNAIRE: "Gestionnaire",
  EMPLOYE: "Employé",
};

/**
 * Barre de navigation supérieure : ouverture du menu mobile, recherche
 * globale, notifications, bascule mode sombre, et menu utilisateur.
 */
export default function Navbar({
  onOpenSidebar,
  notificationCount = 0,
}: {
  onOpenSidebar: () => void;
  notificationCount?: number;
}) {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) router.push(`/materiels?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-surface-border bg-white/80 px-4 py-3 backdrop-blur dark:border-dark-border dark:bg-dark-surface/80 lg:px-6">
      <button onClick={onOpenSidebar} className="text-slate-500 lg:hidden" aria-label="Ouvrir le menu">
        <Menu size={22} />
      </button>

      <form onSubmit={handleSearchSubmit} className="relative hidden flex-1 max-w-md sm:block">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          placeholder="Recherche globale (matériel, référence, employé...)"
          className="input-field pl-9"
        />
      </form>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="btn-ghost h-9 w-9 p-0"
          aria-label="Basculer le mode sombre"
          title="Mode clair / sombre"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="btn-ghost relative h-9 w-9 p-0" aria-label="Notifications">
          <Bell size={18} />
          {notificationCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-semibold text-white">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setUserMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface-muted dark:hover:bg-white/5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700 dark:bg-primary-950/50 dark:text-primary-400">
              {session?.user?.name?.charAt(0)?.toUpperCase() ?? <UserIcon size={16} />}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight text-slate-800 dark:text-slate-100">
                {session?.user?.name ?? "Utilisateur"}
              </p>
              <p className="text-xs leading-tight text-slate-400">
                {ROLE_LABELS[(session?.user as any)?.role] ?? ""}
              </p>
            </div>
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 animate-fade-in rounded-xl border border-surface-border bg-white py-1.5 shadow-card dark:border-dark-border dark:bg-dark-surface">
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-white/5"
              >
                <LogOut size={15} /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
