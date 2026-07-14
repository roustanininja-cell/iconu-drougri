import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/dashboard — Agrège les chiffres clés affichés sur le tableau de bord :
 * total matériel, disponibilités, prêts en cours, maintenance, répartition par
 * catégorie et activités récentes.
 */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const [total, available, borrowed, maintenance, byCategory, recentActivity, warrantyAlerts, lateLoans] =
    await Promise.all([
      prisma.material.count(),
      prisma.material.count({ where: { status: "DISPONIBLE" } }),
      prisma.material.count({ where: { status: "EMPRUNTE" } }),
      prisma.material.count({ where: { status: "EN_MAINTENANCE" } }),
      prisma.category.findMany({
        select: { name: true, color: true, _count: { select: { materials: true } } },
      }),
      prisma.activityLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      }),
      prisma.material.findMany({
        where: { warrantyEnd: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } },
        select: { id: true, name: true, warrantyEnd: true },
      }),
      prisma.loan.findMany({
        where: { status: "EN_COURS", expectedReturnAt: { lt: new Date() } },
        include: { material: true, employee: true },
      }),
    ]);

  return NextResponse.json({
    stats: { total, available, borrowed, maintenance },
    byCategory: byCategory.map((c) => ({ name: c.name, color: c.color, count: c._count.materials })),
    recentActivity,
    notifications: {
      warrantyAlerts,
      lateLoans,
    },
  });
}
