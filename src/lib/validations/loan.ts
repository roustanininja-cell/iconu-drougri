import { z } from "zod";

export const loanSchema = z.object({
  materialId: z.string().min(1, "Le matériel est requis."),
  employeeId: z.string().min(1, "L'employé est requis."),
  checkoutDate: z.string().min(1, "La date de sortie est requise."),
  expectedReturnAt: z.string().min(1, "La date de retour prévue est requise."),
  notes: z.string().optional(),
});

export const loanReturnSchema = z.object({
  returnedAt: z.string().min(1, "La date de retour est requise."),
  signatureUrl: z.string().optional(),
});

export type LoanInput = z.infer<typeof loanSchema>;
