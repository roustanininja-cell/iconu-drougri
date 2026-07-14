import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/reports?format=csv
 * Exporte l'inventaire complet du matériel au format CSV.
 * Les exports PDF et Excel sont générés côté client (voir src/lib/export.ts)
 * à partir des mêmes données, pour éviter une dépendance serveur lourde.
 */
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "csv";

  const materials = await prisma.material.findMany({ include: { category: true } });

  if (format === "csv") {
    const header = [
      "Nom",
      "Référence",
      "Catégorie",
      "Marque",
      "N° de série",
      "État",
      "Localisation",
      "Date d'achat",
      "Fin de garantie",
      "Valeur (MAD)",
    ].join(";");

    const rows = materials.map((m) =>
      [
        m.name,
        m.reference,
        m.category.name,
        m.brand ?? "",
        m.serialNumber ?? "",
        m.status,
        m.location ?? "",
        m.purchaseDate?.toISOString().slice(0, 10) ?? "",
        m.warrantyEnd?.toISOString().slice(0, 10) ?? "",
        m.value?.toString() ?? "",
      ].join(";")
    );

    const csv = [header, ...rows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="inventaire-iconu-drougri.csv"`,
      },
    });
  }

  return NextResponse.json({ error: "Format non pris en charge côté serveur." }, { status: 400 });
}
