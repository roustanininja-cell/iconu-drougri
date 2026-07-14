import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { employeeSchema } from "@/lib/validations/employee";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

/** GET /api/employees — Liste des employés avec recherche instantanée. */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  const employees = await prisma.employee.findMany({
    where: q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { department: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { lastName: "asc" },
    include: { _count: { select: { loans: true } } },
  });

  return NextResponse.json(employees);
}

/** POST /api/employees — Crée un nouvel employé. */
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = employeeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const employee = await prisma.employee.create({ data: parsed.data });

  await logActivity({
    userId: session.user.id,
    action: "CREATION",
    entity: "EMPLOYE",
    entityId: employee.id,
    entityName: `${employee.firstName} ${employee.lastName}`,
  });

  return NextResponse.json(employee, { status: 201 });
}
