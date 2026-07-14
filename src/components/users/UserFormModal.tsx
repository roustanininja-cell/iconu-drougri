"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import { userSchema, type UserInput } from "@/lib/validations/user";
import { Loader2 } from "lucide-react";

/** Formulaire de création d'un compte utilisateur (réservé à l'administrateur). */
export default function UserFormModal({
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
    formState: { errors, isSubmitting },
    reset,
  } = useForm<UserInput>({
    resolver: zodResolver(userSchema),
    defaultValues: { name: "", email: "", password: "", role: "EMPLOYE" },
  });

  async function onSubmit(values: UserInput) {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      toast.error("Une erreur est survenue. Cet email est peut-être déjà utilisé.");
      return;
    }

    toast.success("Utilisateur créé avec succès.");
    reset();
    onSuccess();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un utilisateur">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label-field">Nom complet *</label>
          <input {...register("name")} className="input-field" />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
        </div>

        <div>
          <label className="label-field">Email *</label>
          <input type="email" {...register("email")} className="input-field" />
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
        </div>

        <div>
          <label className="label-field">Mot de passe temporaire *</label>
          <input type="password" {...register("password")} className="input-field" placeholder="Au moins 8 caractères" />
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
        </div>

        <div>
          <label className="label-field">Rôle *</label>
          <select {...register("role")} className="input-field">
            <option value="ADMIN">Administrateur — accès complet</option>
            <option value="GESTIONNAIRE">Gestionnaire — gestion du matériel</option>
            <option value="EMPLOYE">Employé — consultation uniquement</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            Créer le compte
          </button>
        </div>
      </form>
    </Modal>
  );
}
