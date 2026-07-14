"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import { categorySchema, type CategoryInput } from "@/lib/validations/category";
import { Loader2 } from "lucide-react";

const ICON_OPTIONS = ["Laptop", "Router", "Armchair", "Wrench", "Truck", "Package"];
const COLOR_OPTIONS = ["#0F62FE", "#0A3FA8", "#6B7280", "#B45309", "#065F46", "#7C3AED"];

/** Formulaire de création de catégorie de matériel. */
export default function CategoryFormModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", icon: ICON_OPTIONS[0], color: COLOR_OPTIONS[0] },
  });

  const selectedColor = watch("color");

  async function onSubmit(values: CategoryInput) {
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      toast.error("Une erreur est survenue.");
      return;
    }

    toast.success("Catégorie ajoutée avec succès.");
    reset();
    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajouter une catégorie">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label-field">Nom *</label>
          <input {...register("name")} className="input-field" placeholder="Ex. Informatique" />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="label-field">Icône</label>
          <select {...register("icon")} className="input-field">
            {ICON_OPTIONS.map((icon) => (
              <option key={icon} value={icon}>
                {icon}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-field">Couleur d'accent</label>
          <div className="flex gap-2">
            {COLOR_OPTIONS.map((color) => (
              <button
                type="button"
                key={color}
                onClick={() => setValue("color", color)}
                className="h-8 w-8 rounded-full ring-offset-2 transition-shadow"
                style={{ backgroundColor: color, boxShadow: selectedColor === color ? `0 0 0 2px ${color}` : "none" }}
                aria-label={`Choisir la couleur ${color}`}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            Ajouter
          </button>
        </div>
      </form>
    </Modal>
  );
}
