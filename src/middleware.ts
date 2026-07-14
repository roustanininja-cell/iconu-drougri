import { withAuth } from "next-auth/middleware";

/**
 * Protège toutes les routes du dashboard : un utilisateur non connecté
 * est automatiquement redirigé vers /login (voir pages.signIn dans lib/auth.ts).
 */
export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/materiels/:path*",
    "/employes/:path*",
    "/prets/:path*",
    "/maintenance/:path*",
    "/categories/:path*",
    "/historique/:path*",
    "/utilisateurs/:path*",
  ],
};
