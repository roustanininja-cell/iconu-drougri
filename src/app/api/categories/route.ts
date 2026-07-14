import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validations/category";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

/** GET /api/categories — Liste des catégories avec le nombre de matériels associés. */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { materials: true } } },
  });

  return NextResponse.json(categories);
}

/** POST /api/categories — Crée une nouvelle catégorie. */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const category = await prisma.category.create({ data: parsed.data });

  await logActivity({
    userId: session.user.id,
    action: "CREATION",
    entity: "CATEGORIE",
    entityId: category.id,
    entityName: category.name,
  });

  return NextResponse.json(category, { status: 201 });
}
