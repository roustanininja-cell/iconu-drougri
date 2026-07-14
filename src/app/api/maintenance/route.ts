import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { maintenanceSchema } from "@/lib/validations/maintenance";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

/** GET /api/maintenance — Historique des opérations de maintenance. */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;

  const items = await prisma.maintenance.findMany({
    where: status ? { status: status as any } : undefined,
    include: { material: { include: { category: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(items);
}

/**
 * POST /api/maintenance — Déclare une panne / planifie une maintenance.
 * Le matériel concerné passe automatiquement au statut EN_MAINTENANCE.
 */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = maintenanceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const [maintenance] = await prisma.$transaction([
    prisma.maintenance.create({
      data: {
        ...parsed.data,
        plannedDate: parsed.data.plannedDate ? new Date(parsed.data.plannedDate) : undefined,
      },
      include: { material: true },
    }),
    prisma.material.update({ where: { id: parsed.data.materialId }, data: { status: "EN_MAINTENANCE" } }),
  ]);

  await logActivity({
    userId: session.user.id,
    action: "MAINTENANCE",
    entity: "MAINTENANCE",
    entityId: maintenance.id,
    entityName: maintenance.material.name,
  });

  return NextResponse.json(maintenance, { status: 201 });
}
