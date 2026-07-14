import { z } from "zod";

/**
 * Schéma de validation pour la création/modification d'un matériel.
 * Utilisé à la fois côté formulaire (React Hook Form) et côté API (routes).
 */
export const materialSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  reference: z.string().min(2, "La référence est requise."),
  categoryId: z.string().min(1, "La catégorie est requise."),
  brand: z.string().optional(),
  serialNumber: z.string().optional(),
  status: z.enum(["DISPONIBLE", "EMPRUNTE", "EN_MAINTENANCE", "HORS_SERVICE", "RETIRE"]),
  location: z.string().optional(),
  purchaseDate: z.string().optional(),
  warrantyEnd: z.string().optional(),
  value: z.coerce.number().nonnegative("La valeur doit être positive.").optional(),
  description: z.string().optional(),
  photoUrl: z.string().optional(),
});

export type MaterialInput = z.infer<typeof materialSchema>;
