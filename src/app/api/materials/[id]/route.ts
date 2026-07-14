import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { materialSchema } from "@/lib/validations/material";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

interface Params {
  params: { id: string };
}

/** GET /api/materials/[id] — Détail d'un matériel. */
export async function GET(_request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const material = await prisma.material.findUnique({
    where: { id: params.id },
    include: { category: true, loans: true, maintenances: true },
  });

  if (!material) return NextResponse.json({ error: "Matériel introuvable." }, { status: 404 });
  return NextResponse.json(material);
}

/** PATCH /api/materials/[id] — Modifie un matériel existant. */
export async function PATCH(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = materialSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const material = await prisma.material.update({
    where: { id: params.id },
    data: {
      ...parsed.data,
      purchaseDate: parsed.data.purchaseDate ? new Date(parsed.data.purchaseDate) : undefined,
      warrantyEnd: parsed.data.warrantyEnd ? new Date(parsed.data.warrantyEnd) : undefined,
    },
  });

  await logActivity({
    userId: session.user.id,
    action: "MODIFICATION",
    entity: "MATERIEL",
    entityId: material.id,
    entityName: material.name,
  });

  return NextResponse.json(material);
}

/** DELETE /api/materials/[id] — Supprime un matériel. */
export async function DELETE(_request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const material = await prisma.material.delete({ where: { id: params.id } });

  await logActivity({
    userId: session.user.id,
    action: "SUPPRESSION",
    entity: "MATERIEL",
    entityId: material.id,
    entityName: material.name,
  });

  return NextResponse.json({ success: true });
}
