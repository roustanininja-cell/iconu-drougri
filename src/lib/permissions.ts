import type { Role } from "@prisma/client";

/**
 * Matrice de permissions simple par rôle.
 *  - ADMIN : accès complet, y compris gestion des utilisateurs.
 *  - GESTIONNAIRE : gestion du matériel/employés/prêts/maintenance, pas des utilisateurs.
 *  - EMPLOYE : lecture seule sur son propre matériel emprunté.
 */
export function canManageMaterials(role: Role) {
  return role === "ADMIN" || role === "GESTIONNAIRE";
}

export function canManageUsers(role: Role) {
  return role === "ADMIN";
}

export function canViewAll(role: Role) {
  return role === "ADMIN" || role === "GESTIONNAIRE";
}
