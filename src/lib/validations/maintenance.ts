import { z } from "zod";

export const maintenanceSchema = z.object({
  materialId: z.string().min(1, "Le matériel est requis."),
  issue: z.string().min(3, "Merci de décrire la panne."),
  plannedDate: z.string().optional(),
  technician: z.string().optional(),
  cost: z.coerce.number().nonnegative().optional(),
  status: z.enum(["PLANIFIEE", "EN_COURS", "TERMINEE", "ANNULEE"]),
  notes: z.string().optional(),
});

export type MaintenanceInput = z.infer<typeof maintenanceSchema>;
