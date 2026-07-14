import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loanReturnSchema } from "@/lib/validations/loan";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

interface Params {
  params: { id: string };
}

/**
 * PATCH /api/loans/[id] — Enregistre le retour du matériel.
 * Body attendu : { returnedAt, signatureUrl? }
 * Remet automatiquement le matériel au statut DISPONIBLE.
 */
export async function PATCH(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = loanReturnSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existingLoan = await prisma.loan.findUnique({ where: { id: params.id } });
  if (!existingLoan) return NextResponse.json({ error: "Prêt introuvable." }, { status: 404 });

  const [loan] = await prisma.$transaction([
    prisma.loan.update({
      where: { id: params.id },
      data: {
        returnedAt: new Date(parsed.data.returnedAt),
        signatureUrl: parsed.data.signatureUrl,
        status: "RETOURNE",
      },
      include: { material: true, employee: true },
    }),
    prisma.material.update({ where: { id: existingLoan.materialId }, data: { status: "DISPONIBLE" } }),
  ]);

  await logActivity({
    userId: session.user.id,
    action: "RETOUR",
    entity: "PRET",
    entityId: loan.id,
    entityName: `${loan.material.name} ← ${loan.employee.firstName} ${loan.employee.lastName}`,
  });

  return NextResponse.json(loan);
}
