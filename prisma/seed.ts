/**
 * Script de peuplement (seed) de la base de données.
 * Lancer avec : npm run prisma:seed
 *
 * Crée :
 *  - 3 comptes utilisateurs (Admin / Gestionnaire / Employé)
 *  - Les catégories de base
 *  - Quelques employés, matériels, prêts et opérations de maintenance
 */
import { PrismaClient, Role, MaterialStatus, LoanStatus, MaintenanceStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Peuplement de la base de données ICONU Drougri...");

  // --- Catégories ---------------------------------------------------------
  const categoriesData = [
    { name: "Informatique", icon: "Laptop", color: "#0F62FE" },
    { name: "Réseau", icon: "Router", color: "#0A3FA8" },
    { name: "Mobilier", icon: "Armchair", color: "#6B7280" },
    { name: "Outillage", icon: "Wrench", color: "#B45309" },
    { name: "Véhicules", icon: "Truck", color: "#065F46" },
    { name: "Autres", icon: "Package", color: "#7C3AED" },
  ];

  const categories = await Promise.all(
    categoriesData.map((c) =>
      prisma.category.upsert({ where: { name: c.name }, update: {}, create: c })
    )
  );

  // --- Utilisateurs ---------------------------------------------------------
  const passwordHash = await bcrypt.hash("Password123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@iconu-drougri.com" },
    update: {},
    create: {
      name: "Amine El Fassi",
      email: "admin@iconu-drougri.com",
      passwordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "gestionnaire@iconu-drougri.com" },
    update: {},
    create: {
      name: "Salma Bennani",
      email: "gestionnaire@iconu-drougri.com",
      passwordHash,
      role: Role.GESTIONNAIRE,
    },
  });

  // --- Employés ---------------------------------------------------------
  const employee1 = await prisma.employee.upsert({
    where: { email: "youssef.alaoui@iconu-drougri.com" },
    update: {},
    create: {
      firstName: "Youssef",
      lastName: "Alaoui",
      position: "Technicien réseau",
      department: "IT",
      phone: "+212 6 00 00 00 01",
      email: "youssef.alaoui@iconu-drougri.com",
    },
  });

  const employee2 = await prisma.employee.upsert({
    where: { email: "imane.tazi@iconu-drougri.com" },
    update: {},
    create: {
      firstName: "Imane",
      lastName: "Tazi",
      position: "Chargée de communication",
      department: "Marketing",
      phone: "+212 6 00 00 00 02",
      email: "imane.tazi@iconu-drougri.com",
    },
  });

  await prisma.user.upsert({
    where: { email: "youssef.alaoui@iconu-drougri.com" },
    update: {},
    create: {
      name: "Youssef Alaoui",
      email: "youssef.alaoui@iconu-drougri.com",
      passwordHash,
      role: Role.EMPLOYE,
      employeeId: employee1.id,
    },
  });

  // --- Matériel ---------------------------------------------------------
  const laptop = await prisma.material.upsert({
    where: { reference: "INF-0001" },
    update: {},
    create: {
      name: "MacBook Pro 14”",
      reference: "INF-0001",
      categoryId: categories[0].id,
      brand: "Apple",
      serialNumber: "SN-MBP-0001",
      status: MaterialStatus.EMPRUNTE,
      location: "Siège - Bureau 204",
      purchaseDate: new Date("2024-02-10"),
      warrantyEnd: new Date("2026-02-10"),
      value: 22000,
      description: "Poste de travail développeur, 16 Go RAM / 512 Go SSD.",
    },
  });

  const router = await prisma.material.upsert({
    where: { reference: "RES-0001" },
    update: {},
    create: {
      name: "Routeur Cisco ISR 4331",
      reference: "RES-0001",
      categoryId: categories[1].id,
      brand: "Cisco",
      serialNumber: "SN-CIS-0001",
      status: MaterialStatus.DISPONIBLE,
      location: "Salle serveur",
      purchaseDate: new Date("2023-06-01"),
      warrantyEnd: new Date("2025-06-01"),
      value: 18000,
      description: "Routeur d'agence pour la connectivité inter-sites.",
    },
  });

  const drill = await prisma.material.upsert({
    where: { reference: "OUT-0001" },
    update: {},
    create: {
      name: "Perceuse visseuse Bosch",
      reference: "OUT-0001",
      categoryId: categories[3].id,
      brand: "Bosch",
      serialNumber: "SN-BSH-0001",
      status: MaterialStatus.EN_MAINTENANCE,
      location: "Atelier",
      purchaseDate: new Date("2022-09-15"),
      warrantyEnd: new Date("2024-09-15"),
      value: 1200,
      description: "Perceuse-visseuse sans fil 18V.",
    },
  });

  // --- Prêt en cours ---------------------------------------------------------
  await prisma.loan.create({
    data: {
      materialId: laptop.id,
      employeeId: employee1.id,
      checkoutDate: new Date("2026-06-01"),
      expectedReturnAt: new Date("2026-08-01"),
      status: LoanStatus.EN_COURS,
    },
  });

  // --- Historique de prêt terminé ---------------------------------------------------------
  await prisma.loan.create({
    data: {
      materialId: router.id,
      employeeId: employee2.id,
      checkoutDate: new Date("2026-03-01"),
      expectedReturnAt: new Date("2026-03-15"),
      returnedAt: new Date("2026-03-14"),
      status: LoanStatus.RETOURNE,
    },
  });

  // --- Maintenance ---------------------------------------------------------
  await prisma.maintenance.create({
    data: {
      materialId: drill.id,
      issue: "Batterie ne tient plus la charge",
      plannedDate: new Date("2026-07-15"),
      technician: "Rachid (atelier interne)",
      status: MaintenanceStatus.PLANIFIEE,
    },
  });

  console.log("Peuplement terminé avec succès.");
  console.log("Comptes de démonstration (mot de passe : Password123!) :");
  console.log("  - admin@iconu-drougri.com (Administrateur)");
  console.log("  - gestionnaire@iconu-drougri.com (Gestionnaire)");
  console.log("  - youssef.alaoui@iconu-drougri.com (Employé)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
