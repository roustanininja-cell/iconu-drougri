import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/activity-logs — Journal complet des actions effectuées sur l'application.
 * Alimenté automatiquement par toutes les routes API (création, modification,
 * suppression, attribution, retour, maintenance, connexion).
 */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "50");
  const entity = searchParams.get("entity") ?? undefined;

  const logs = await prisma.activityLog.findMany({
    where: entity ? { entity: entity as any } : undefined,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return NextResponse.json(logs);
}
