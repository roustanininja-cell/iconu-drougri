# ICONU Drougri — Gestion de matériel

Application web complète de gestion du matériel d'entreprise : dashboard,
inventaire, catégories, employés, prêts, maintenance, historique et rôles
utilisateurs.

## Stack technique

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **Tailwind CSS** (mode clair/sombre)
- **Prisma** + **PostgreSQL**
- **NextAuth** (authentification par identifiants)
- **React Hook Form** + **Zod** (formulaires validés)
- **TanStack Table** (tableaux triables/paginés)
- **Recharts** (graphiques du dashboard)
- **Lucide Icons**
- Exports **PDF** (jsPDF), **Excel** (SheetJS) et **CSV**

## Prérequis

- Node.js 18.18 ou supérieur
- Une base de données PostgreSQL (locale, Docker, ou hébergée : Supabase,
  Neon, Railway...)

## Installation

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env
# Renseigner DATABASE_URL et NEXTAUTH_SECRET dans .env
# Générer un secret : openssl rand -base64 32

# 3. Créer le schéma en base de données
npm run prisma:migrate

# 4. Peupler la base avec des données de démonstration
npm run prisma:seed

# 5. Lancer le serveur de développement
npm run dev
```

L'application est accessible sur http://localhost:3000.

## Comptes de démonstration (après `prisma:seed`)

Mot de passe pour tous les comptes : `Password123!`

| Rôle          | Email                              |
|---------------|-------------------------------------|
| Administrateur | admin@iconu-drougri.com            |
| Gestionnaire   | gestionnaire@iconu-drougri.com     |
| Employé        | youssef.alaoui@iconu-drougri.com   |

## Structure du projet

```
prisma/
  schema.prisma        # Modèle de données (Users, Employees, Materials,
                        # Categories, Loans, Maintenance, ActivityLogs...)
  seed.ts               # Script de données de démonstration

src/
  app/
    login/               # Page de connexion
    reset-password/       # Réinitialisation du mot de passe
    (dashboard)/           # Groupe de routes protégées (Sidebar + Navbar)
      dashboard/
      materiels/
      categories/
      employes/
      prets/
      maintenance/
      historique/
      utilisateurs/
    api/                  # Routes API (REST) — une route par ressource
  components/
    layout/                # Sidebar, Navbar
    dashboard/              # Cartes stats, graphiques, activité récente
    materials/, employees/, loans/, maintenance/, users/   # Formulaires modaux
    ui/                    # Composants génériques (Modal, DataTable, Badge...)
    providers/              # SessionProvider, ThemeProvider (mode sombre)
  lib/
    prisma.ts, auth.ts, utils.ts, activity-log.ts, permissions.ts, export.ts
    validations/            # Schémas Zod (partagés formulaire ↔ API)
  types/                   # Types TypeScript partagés
  middleware.ts             # Protection des routes du dashboard
```

## Rôles et permissions

| Rôle          | Permissions                                                        |
|---------------|----------------------------------------------------------------------|
| ADMIN         | Accès complet, y compris la gestion des comptes utilisateurs        |
| GESTIONNAIRE  | Gestion du matériel, employés, catégories, prêts, maintenance       |
| EMPLOYE       | Consultation du matériel et de ses propres prêts                    |

La matrice de permissions se trouve dans `src/lib/permissions.ts` et est
appliquée à la fois côté interface (masquage des actions) et côté API
(vérification systématique de la session et du rôle).

## Historique automatique

Chaque action métier (création, modification, suppression, attribution,
retour, maintenance, connexion) est journalisée automatiquement dans la
table `ActivityLog` via `src/lib/activity-log.ts`, appelé depuis chaque
route API concernée. Le module « Historique » affiche ce journal, filtrable
par type d'entité.

## Notifications

Le tableau de bord calcule automatiquement :
- les matériels dont la garantie expire sous 30 jours,
- les prêts en cours dont la date de retour prévue est dépassée.

## Prochaines étapes suggérées

- Brancher un fournisseur d'envoi d'emails (Resend, SendGrid...) dans
  `src/app/api/auth/reset-password/route.ts` pour l'envoi réel du lien de
  réinitialisation.
- Ajouter le téléversement de photos de matériel vers un stockage (S3,
  Cloudinary...) plutôt qu'une simple URL.
- Ajouter des tests (Vitest / Playwright) selon les conventions de l'équipe.
