import { z } from "zod";

export const employeeSchema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères."),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  position: z.string().min(2, "La fonction est requise."),
  department: z.string().min(2, "Le service est requis."),
  phone: z.string().optional(),
  email: z.string().email("Adresse email invalide."),
});

export type EmployeeInput = z.infer<typeof employeeSchema>;
