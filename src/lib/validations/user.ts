import { z } from "zod";

export const userSchema = z.object({
  name: z.string().min(2, "Le nom est requis."),
  email: z.string().email("Adresse email invalide."),
  password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères.").optional(),
  role: z.enum(["ADMIN", "GESTIONNAIRE", "EMPLOYE"]),
  isActive: z.boolean().optional(),
});

export type UserInput = z.infer<typeof userSchema>;
