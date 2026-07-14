import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { maintenanceSchema } from "@/lib/validations/maintenance";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

interface Params {
  params: { id: string };
}

/**
 * PATCH /api/maintenance/[id] — Met à jour une opération de maintenance.
 * Si le statut passe à TERMINEE, le matériel repasse automatiquement à DISPONIBLE
 * et la date de clôture est enregistrée.
 */
export async function PATCH(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = maintenanceSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existing = await prisma.maintenance.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: "Opération introuvable." }, { status: 404 });

  const isCompleting = parsed.data.status === "TERMINEE";

  const operations = [
    prisma.maintenance.update({
      where: { id: params.id },
      data: {
        ...parsed.data,
        plannedDate: parsed.data.plannedDate ? new Date(parsed.data.plannedDate) : undefined,
        completedAt: isCompleting ? new Date() : undefined,
      },
      include: { material: true },
    }),
  ];

  if (isCompleting) {
    operations.push(
      prisma.material.update({ where: { id: existing.materialId }, data: { status: "DISPONIBLE" } }) as any
    );
  }

  const [maintenance] = await prisma.$transaction(operations as any);

  await logActivity({
    userId: session.user.id,
    action: "MAINTENANCE",
    entity: "MAINTENANCE",
    entityId: (maintenance as any).id,
    entityName: (maintenance as any).material?.name,
  });

  return NextResponse.json(maintenance);
}
