import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Fusionne des classes Tailwind en gérant proprement les conflits. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formate une date au format français (jj/mm/aaaa). */
export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
}

/** Formate un montant en dirhams marocains. */
export function formatCurrency(value: number | string | null | undefined) {
  if (value === null || value === undefined) return "—";
  const n = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "MAD" }).format(n);
}

/** Retourne true si une date de garantie est dépassée ou expire sous 30 jours. */
export function isWarrantyExpiringSoon(warrantyEnd: Date | string | null | undefined) {
  if (!warrantyEnd) return false;
  const end = typeof warrantyEnd === "string" ? new Date(warrantyEnd) : warrantyEnd;
  const diffDays = (end.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays <= 30;
}

/** Génère une référence de matériel lisible à partir d'une catégorie et d'un compteur. */
export function generateReference(categoryPrefix: string, sequence: number) {
  return `${categoryPrefix.toUpperCase().slice(0, 3)}-${String(sequence).padStart(4, "0")}`;
}
