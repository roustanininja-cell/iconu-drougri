import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { userSchema } from "@/lib/validations/user";
import { logActivity } from "@/lib/activity-log";
import { canManageUsers } from "@/lib/permissions";

interface Params {
  params: { id: string };
}

/** PATCH /api/users/[id] — Modifie un utilisateur (rôle, statut, mot de passe). */
export async function PATCH(request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageUsers(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = userSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { password, ...rest } = parsed.data;

  const user = await prisma.user.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });

  await logActivity({
    userId: session.user.id,
    action: "MODIFICATION",
    entity: "UTILISATEUR",
    entityId: user.id,
    entityName: user.name,
  });

  return NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive });
}

/** DELETE /api/users/[id] — Supprime un compte utilisateur. */
export async function DELETE(_request: Request, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  if (!canManageUsers(session.user.role)) {
    return NextResponse.json({ error: "Permission refusée." }, { status: 403 });
  }

  if (params.id === session.user.id) {
    return NextResponse.json({ error: "Vous ne pouvez pas supprimer votre propre compte." }, { status: 400 });
  }

  const user = await prisma.user.delete({ where: { id: params.id } });

  await logActivity({
    userId: session.user.id,
    action: "SUPPRESSION",
    entity: "UTILISATEUR",
    entityId: user.id,
    entityName: user.name,
  });

  return NextResponse.json({ success: true });
}
