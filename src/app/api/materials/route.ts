import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { materialSchema } from "@/lib/validations/material";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

/**
 * GET /api/materials
 * Liste le matériel avec recherche, filtres, tri et pagination.
 * Paramètres de requête pris en charge :
 *   q          — recherche instantanée (nom, référence, marque, n° de série)
 *   categoryId — filtre par catégorie
 *   status     — filtre par état
 *   sortBy     — colonne de tri (name | reference | purchaseDate | value)
 *   sortDir    — asc | desc
 *   page, pageSize — pagination
 */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const categoryId = searchParams.get("categoryId") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const sortBy = searchParams.get("sortBy") ?? "createdAt";
  const sortDir = (searchParams.get("sortDir") ?? "desc") as "asc" | "desc";
  const page = Number(searchParams.get("page") ?? "1");
  const pageSize = Number(searchParams.get("pageSize") ?? "10");

  const where = {
    AND: [
      q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { reference: { contains: q, mode: "insensitive" as const } },
              { brand: { contains: q, mode: "insensitive" as const } },
              { serialNumber: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {},
      categoryId ? { categoryId } : {},
      status ? { status: status as any } : {},
    ],
  };

  const [items, total] = await Promise.all([
    prisma.material.findMany({
      where,
      include: { category: true },
      orderBy: { [sortBy]: sortDir },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.material.count({ where }),
  ]);

  return NextResponse.json({ items, total, page, pageSize });
}

/**
 * POST /api/materials
 * Crée un nouveau matériel. Réservé aux rôles ADMIN et GESTIONNAIRE.
 */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = materialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const material = await prisma.material.create({
    data: {
      ...parsed.data,
      purchaseDate: parsed.data.purchaseDate ? new Date(parsed.data.purchaseDate) : undefined,
      warrantyEnd: parsed.data.warrantyEnd ? new Date(parsed.data.warrantyEnd) : undefined,
    },
  });

  await logActivity({
    userId: session.user.id,
    action: "CREATION",
    entity: "MATERIEL",
    entityId: material.id,
    entityName: material.name,
  });

  return NextResponse.json(material, { status: 201 });
}
