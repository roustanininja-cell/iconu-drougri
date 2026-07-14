"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import { maintenanceSchema, type MaintenanceInput } from "@/lib/validations/maintenance";
import type { Material } from "@/types";
import { Loader2 } from "lucide-react";

/** Formulaire de déclaration de panne / planification d'une maintenance. */
export default function MaintenanceFormModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [materials, setMaterials] = useState<Material[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<MaintenanceInput>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: { status: "PLANIFIEE", issue: "", technician: "", plannedDate: "", notes: "" },
  });

  useEffect(() => {
    if (!open) return;
    fetch("/api/materials?pageSize=200")
      .then((res) => res.json())
      .then((json) => setMaterials(json.items ?? []));
  }, [open]);

  async function onSubmit(values: MaintenanceInput) {
    const res = await fetch("/api/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      toast.error("Impossible d'enregistrer cette opération.");
      return;
    }

    toast.success("Maintenance enregistrée. Le matériel est marqué « en maintenance ».");
    reset();
    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Déclarer une panne / planifier une maintenance">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label-field">Matériel *</label>
          <select {...register("materialId")} className="input-field">
            <option value="">Sélectionner un matériel</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.reference})
              </option>
            ))}
          </select>
          {errors.materialId && <p className="mt-1 text-xs text-red-500">{errors.materialId.message}</p>}
        </div>

        <div>
          <label className="label-field">Panne / motif *</label>
          <textarea {...register("issue")} rows={2} className="input-field resize-none" placeholder="Décrire le problème constaté" />
          {errors.issue && <p className="mt-1 text-xs text-red-500">{errors.issue.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">Date planifiée</label>
            <input type="date" {...register("plannedDate")} className="input-field" />
          </div>
          <div>
            <label className="label-field">Technicien</label>
            <input {...register("technician")} className="input-field" placeholder="Nom du technicien" />
          </div>
        </div>

        <div>
          <label className="label-field">Coût estimé (MAD)</label>
          <input type="number" step="0.01" {...register("cost")} className="input-field" />
        </div>

        <div>
          <label className="label-field">Notes</label>
          <textarea {...register("notes")} rows={2} className="input-field resize-none" />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}
