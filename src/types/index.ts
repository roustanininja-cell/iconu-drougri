/**
 * Types partagés côté client. Reprennent la forme des modèles Prisma
 * (avec dates sérialisées en string, car transmises via JSON par l'API).
 */

export type MaterialStatus = "DISPONIBLE" | "EMPRUNTE" | "EN_MAINTENANCE" | "HORS_SERVICE" | "RETIRE";
export type LoanStatus = "EN_COURS" | "RETOURNE" | "EN_RETARD";
export type MaintenanceStatus = "PLANIFIEE" | "EN_COURS" | "TERMINEE" | "ANNULEE";
export type Role = "ADMIN" | "GESTIONNAIRE" | "EMPLOYE";

export interface Category {
  id: string;
  name: string;
  icon?: string | null;
  color?: string | null;
  _count?: { materials: number };
}

export interface Material {
  id: string;
  name: string;
  reference: string;
  categoryId: string;
  category: Category;
  brand?: string | null;
  serialNumber?: string | null;
  status: MaterialStatus;
  location?: string | null;
  purchaseDate?: string | null;
  warrantyEnd?: string | null;
  value?: string | number | null;
  description?: string | null;
  photoUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  department: string;
  phone?: string | null;
  email: string;
  isActive: boolean;
  _count?: { loans: number };
}

export interface Loan {
  id: string;
  materialId: string;
  material: Material;
  employeeId: string;
  employee: Employee;
  checkoutDate: string;
  expectedReturnAt: string;
  returnedAt?: string | null;
  signatureUrl?: string | null;
  status: LoanStatus;
  notes?: string | null;
}

export interface Maintenance {
  id: string;
  materialId: string;
  material: Material;
  issue: string;
  plannedDate?: string | null;
  completedAt?: string | null;
  cost?: string | number | null;
  technician?: string | null;
  status: MaintenanceStatus;
  notes?: string | null;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  entityId?: string | null;
  entityName?: string | null;
  details?: string | null;
  createdAt: string;
  user?: { name: string; email: string } | null;
}
