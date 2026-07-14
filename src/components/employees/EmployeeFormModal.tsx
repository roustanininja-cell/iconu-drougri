"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import { employeeSchema, type EmployeeInput } from "@/lib/validations/employee";
import type { Employee } from "@/types";
import { Loader2 } from "lucide-react";

/** Formulaire de création / modification d'un employé. */
export default function EmployeeFormModal({
  open,
  onClose,
  onSuccess,
  employee,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employee?: Employee | null;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EmployeeInput>({
    resolver: zodResolver(employeeSchema),
    values: employee
      ? {
          firstName: employee.firstName,
          lastName: employee.lastName,
          position: employee.position,
          department: employee.department,
          phone: employee.phone ?? "",
          email: employee.email,
        }
      : { firstName: "", lastName: "", position: "", department: "", phone: "", email: "" },
  });

  async function onSubmit(values: EmployeeInput) {
    const url = employee ? `/api/employees/${employee.id}` : "/api/employees";
    const method = employee ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      toast.error("Une erreur est survenue. Vérifiez les champs du formulaire.");
      return;
    }

    toast.success(employee ? "Employé modifié avec succès." : "Employé ajouté avec succès.");
    reset();
    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title={employee ? "Modifier l'employé" : "Ajouter un employé"}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-field">Prénom *</label>
            <input {...register("firstName")} className="input-field" />
            {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="label-field">Nom *</label>
            <input {...register("lastName")} className="input-field" />
            {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName.message}</p>}
          </div>
          <div>
            <label className="label-field">Fonction *</label>
            <input {...register("position")} className="input-field" placeholder="Ex. Technicien réseau" />
            {errors.position && <p className="mt-1 text-xs text-red-500">{errors.position.message}</p>}
          </div>
          <div>
            <label className="label-field">Service *</label>
            <input {...register("department")} className="input-field" placeholder="Ex. IT" />
            {errors.department && <p className="mt-1 text-xs text-red-500">{errors.department.message}</p>}
          </div>
          <div>
            <label className="label-field">Téléphone</label>
            <input {...register("phone")} className="input-field" placeholder="+212 6 00 00 00 00" />
          </div>
          <div>
            <label className="label-field">Email *</label>
            <input type="email" {...register("email")} className="input-field" />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {employee ? "Enregistrer" : "Ajouter"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
