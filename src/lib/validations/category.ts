import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Le nom de la catégorie est requis."),
  icon: z.string().optional(),
  color: z.string().optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
