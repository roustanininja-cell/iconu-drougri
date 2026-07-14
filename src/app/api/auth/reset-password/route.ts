import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/auth/reset-password
 * Génère un jeton de réinitialisation à durée limitée et l'envoie par email.
 *
 * NOTE D'IMPLÉMENTATION : l'envoi d'email réel (Resend, SendGrid, SMTP...)
 * dépend du fournisseur choisi par l'équipe infra — brancher ici l'appel
 * au service d'emailing. Pour ne jamais révéler si un compte existe,
 * la réponse est volontairement identique dans tous les cas.
 */
export async function POST(request: Request) {
  const { email } = await request.json();

  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000); // valide 1h

    // À brancher : table VerificationToken (fournie par l'adapter Prisma NextAuth)
    // puis envoi de l'email contenant le lien /reset-password/[token].
    await prisma.verificationToken?.create?.({
      data: { identifier: email, token, expires },
    }).catch(() => null);
  }

  return NextResponse.json({
    message: "Si un compte existe pour cette adresse, un email a été envoyé.",
  });
}
