"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import { loanSchema, type LoanInput } from "@/lib/validations/loan";
import type { Material, Employee } from "@/types";
import { Loader2 } from "lucide-react";

/**
 * Formulaire d'attribution d'un matériel à un employé (création d'un prêt).
 * Seuls les matériels au statut DISPONIBLE sont proposés.
 */
export default function LoanFormModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [availableMaterials, setAvailableMaterials] = useState<Material[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LoanInput>({
    resolver: zodResolver(loanSchema),
    defaultValues: {
      checkoutDate: new Date().toISOString().slice(0, 10),
      expectedReturnAt: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    fetch("/api/materials?status=DISPONIBLE&pageSize=200")
      .then((res) => res.json())
      .then((json) => setAvailableMaterials(json.items ?? []));
    fetch("/api/employees")
      .then((res) => res.json())
      .then(setEmployees);
  }, [open]);

  async function onSubmit(values: LoanInput) {
    const res = await fetch("/api/loans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      toast.error(body?.error ?? "Impossible d'attribuer ce matériel.");
      return;
    }

    toast.success("Matériel attribué avec succès.");
    reset();
    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Attribuer un matériel">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label-field">Matériel *</label>
          <select {...register("materialId")} className="input-field">
            <option value="">Sélectionner un matériel disponible</option>
            {availableMaterials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.reference})
              </option>
            ))}
          </select>
          {errors.materialId && <p className="mt-1 text-xs text-red-500">{errors.materialId.message}</p>}
          {availableMaterials.length === 0 && (
            <p className="mt-1 text-xs text-slate-400">Aucun matériel disponible actuellement.</p>
          )}
        </div>

        <div>
          <label className="label-field">Employé *</label>
          <select {...register("employeeId")} className="input-field">
            <option value="">Sélectionner un employé</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.firstName} {e.lastName} — {e.department}
              </option>
            ))}
          </select>
          {errors.employeeId && <p className="mt-1 text-xs text-red-500">{errors.employeeId.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-field">Date de sortie *</label>
            <input type="date" {...register("checkoutDate")} className="input-field" />
            {errors.checkoutDate && <p className="mt-1 text-xs text-red-500">{errors.checkoutDate.message}</p>}
          </div>
          <div>
            <label className="label-field">Retour prévu *</label>
            <input type="date" {...register("expectedReturnAt")} className="input-field" />
            {errors.expectedReturnAt && <p className="mt-1 text-xs text-red-500">{errors.expectedReturnAt.message}</p>}
          </div>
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
            Attribuer
          </button>
        </div>
      </form>
    </Modal>
  );
}
