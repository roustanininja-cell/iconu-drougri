"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import { materialSchema, type MaterialInput } from "@/lib/validations/material";
import type { Category, Material } from "@/types";
import { Loader2 } from "lucide-react";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "DISPONIBLE", label: "Disponible" },
  { value: "EMPRUNTE", label: "Emprunté" },
  { value: "EN_MAINTENANCE", label: "En maintenance" },
  { value: "HORS_SERVICE", label: "Hors service" },
  { value: "RETIRE", label: "Retiré" },
];

/**
 * Formulaire de création / modification de matériel.
 * Validation Zod partagée avec l'API (src/lib/validations/material.ts),
 * ce qui garantit la cohérence des règles côté client et côté serveur.
 */
export default function MaterialFormModal({
  open,
  onClose,
  onSuccess,
  categories,
  material,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  categories: Category[];
  material?: Material | null;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<MaterialInput>({
    resolver: zodResolver(materialSchema),
    values: material
      ? {
          name: material.name,
          reference: material.reference,
          categoryId: material.categoryId,
          brand: material.brand ?? "",
          serialNumber: material.serialNumber ?? "",
          status: material.status,
          location: material.location ?? "",
          purchaseDate: material.purchaseDate?.slice(0, 10) ?? "",
          warrantyEnd: material.warrantyEnd?.slice(0, 10) ?? "",
          value: material.value ? Number(material.value) : undefined,
          description: material.description ?? "",
          photoUrl: material.photoUrl ?? "",
        }
      : {
          name: "",
          reference: "",
          categoryId: categories[0]?.id ?? "",
          status: "DISPONIBLE",
        },
  });

  async function onSubmit(values: MaterialInput) {
    const url = material ? `/api/materials/${material.id}` : "/api/materials";
    const method = material ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      toast.error("Une erreur est survenue. Vérifiez les champs du formulaire.");
      return;
    }

    toast.success(material ? "Matériel modifié avec succès." : "Matériel ajouté avec succès.");
    reset();
    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={material ? "Modifier le matériel" : "Ajouter un matériel"} maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Nom *</label>
            <input {...register("name")} className="input-field" placeholder="Ex. MacBook Pro 14”" />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label className="label-field">Référence *</label>
            <input {...register("reference")} className="input-field" placeholder="Ex. INF-0001" />
            {errors.reference && <p className="mt-1 text-xs text-red-500">{errors.reference.message}</p>}
          </div>

          <div>
            <label className="label-field">Catégorie *</label>
            <select {...register("categoryId")} className="input-field">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="mt-1 text-xs text-red-500">{errors.categoryId.message}</p>}
          </div>

          <div>
            <label className="label-field">État *</label>
            <select {...register("status")} className="input-field">
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-field">Marque</label>
            <input {...register("brand")} className="input-field" placeholder="Ex. Apple" />
          </div>

          <div>
            <label className="label-field">Numéro de série</label>
            <input {...register("serialNumber")} className="input-field" />
          </div>

          <div>
            <label className="label-field">Localisation</label>
            <input {...register("location")} className="input-field" placeholder="Ex. Siège - Bureau 204" />
          </div>

          <div>
            <label className="label-field">Valeur (MAD)</label>
            <input type="number" step="0.01" {...register("value")} className="input-field" />
            {errors.value && <p className="mt-1 text-xs text-red-500">{errors.value.message}</p>}
          </div>

          <div>
            <label className="label-field">Date d'achat</label>
            <input type="date" {...register("purchaseDate")} className="input-field" />
          </div>

          <div>
            <label className="label-field">Fin de garantie</label>
            <input type="date" {...register("warrantyEnd")} className="input-field" />
          </div>
        </div>

        <div>
          <label className="label-field">Photo (URL)</label>
          <input {...register("photoUrl")} className="input-field" placeholder="https://..." />
        </div>

        <div>
          <label className="label-field">Description</label>
          <textarea {...register("description")} rows={3} className="input-field resize-none" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {material ? "Enregistrer" : "Ajouter"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
