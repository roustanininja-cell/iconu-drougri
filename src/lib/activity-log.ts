import { prisma } from "@/lib/prisma";
import type { ActivityAction, ActivityEntity } from "@prisma/client";

/**
 * Enregistre une entrée dans l'historique des actions (ActivityLog).
 * Appelé depuis les routes API après chaque création / modification /
 * suppression / attribution / retour / opération de maintenance,
 * afin de conserver une traçabilité complète et automatique.
 */
export async function logActivity(params: {
  userId?: string | null;
  action: ActivityAction;
  entity: ActivityEntity;
  entityId?: string;
  entityName?: string;
  details?: string;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId ?? undefined,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        entityName: params.entityName,
        details: params.details,
      },
    });
  } catch (error) {
    // On ne bloque jamais une opération métier à cause d'un échec de journalisation.
    console.error("Erreur lors de l'écriture de l'historique :", error);
  }
}
