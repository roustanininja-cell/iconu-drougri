import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { employeeSchema } from "@/lib/validations/employee";
import { logActivity } from "@/lib/activity-log";
import { canManageMaterials } from "@/lib/permissions";

interface Params {
  params: { id: string };
}

/** PATCH /api/employees/[id] — Modifie un employé. */
export async function PATCH(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = employeeSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const employee = await prisma.employee.update({ where: { id: params.id }, data: parsed.data });

  await logActivity({
    userId: session.user.id,
    action: "MODIFICATION",
    entity: "EMPLOYE",
    entityId: employee.id,
    entityName: `${employee.firstName} ${employee.lastName}`,
  });

  return NextResponse.json(employee);
}

/** DELETE /api/employees/[id] — Supprime un employé. */
export async function DELETE(_request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageMaterials(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const employee = await prisma.employee.delete({ where: { id: params.id } });

  await logActivity({
    userId: session.user.id,
    action: "SUPPRESSION",
    entity: "EMPLOYE",
    entityId: employee.id,
    entityName: `${employee.firstName} ${employee.lastName}`,
  });

  return NextResponse.json({ success: true });
}
