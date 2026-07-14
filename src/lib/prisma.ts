import { PrismaClient } from "@prisma/client";

/**
 * Instance unique de PrismaClient, réutilisée entre les rechargements
 * à chaud en développement pour éviter d'épuiser les connexions à la base.
 */
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
