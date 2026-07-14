"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Plus, Tags, Laptop, Router, Armchair, Wrench, Truck, Package } from "lucide-react";
import CategoryFormModal from "@/components/materials/CategoryFormModal";
import EmptyState from "@/components/ui/EmptyState";
import type { Category } from "@/types";

const ICONS: Record<string, any> = { Laptop, Router, Armchair, Wrench, Truck, Package };

/**
 * Page « Catégories » : liste des catégories de matériel avec le nombre
 * d'éléments associés à chacune, et création de nouvelles catégories.
 */
export default function CategoriesPage() {
  const { data: session } = useSession();
  const canManage = session?.user?.role === "ADMIN" || session?.user?.role === "GESTIONNAIRE";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/categories");
    setCategories(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Catégories</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Organisez votre matériel par type (informatique, réseau, mobilier...).
          </p>
        </div>
        {canManage && (
          <button onClick={() => setFormOpen(true)} className="btn-primary">
            <Plus size={16} /> Ajouter une catégorie
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400">Chargement...</div>
      ) : categories.length === 0 ? (
        <EmptyState icon={Tags} title="Aucune catégorie" description="Commencez par créer votre première catégorie." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = ICONS[category.icon ?? "Package"] ?? Package;
            return (
              <div key={category.id} className="card flex items-center gap-4 p-5">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: category.color ?? "#0F62FE" }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{category.name}</p>
                  <p className="text-sm text-slate-400">{category._count?.materials ?? 0} matériel(s)</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CategoryFormModal open={formOpen} onClose={() => setFormOpen(false)} onSuccess={loadCategories} />
    </div>
  );
}
