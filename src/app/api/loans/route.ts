import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loanSchema } from "@/lib/validations/loan";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

/** GET /api/loans — Historique complet des prêts (filtrable par statut). */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;

  const loans = await prisma.loan.findMany({
    where: status ? { status: status as any } : undefined,
    include: { material: { include: { category: true } }, employee: true },
    orderBy: { checkoutDate: "desc" },
  });

  return NextResponse.json(loans);
}

/**
 * POST /api/loans — Attribue un matériel à un employé.
 * Le matériel doit être DISPONIBLE ; son statut passe automatiquement à EMPRUNTE.
 */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = loanSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const material = await prisma.material.findUnique({ where: { id: parsed.data.materialId } });
  if (!material) return NextResponse.json({ error: "Matériel introuvable." }, { status: 404 });
  if (material.status !== "DISPONIBLE") {
    return NextResponse.json({ error: "Ce matériel n'est pas disponible pour un prêt." }, { status: 409 });
  }

  const [loan] = await prisma.$transaction([
    prisma.loan.create({
      data: {
        materialId: parsed.data.materialId,
        employeeId: parsed.data.employeeId,
        checkoutDate: new Date(parsed.data.checkoutDate),
        expectedReturnAt: new Date(parsed.data.expectedReturnAt),
        notes: parsed.data.notes,
      },
      include: { material: true, employee: true },
    }),
    prisma.material.update({ where: { id: parsed.data.materialId }, data: { status: "EMPRUNTE" } }),
  ]);

  await logActivity({
    userId: session.user.id,
    action: "ATTRIBUTION",
    entity: "PRET",
    entityId: loan.id,
    entityName: `${loan.material.name} → ${loan.employee.firstName} ${loan.employee.lastName}`,
  });

  return NextResponse.json(loan, { status: 201 });
}
