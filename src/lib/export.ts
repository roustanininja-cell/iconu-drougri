"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { formatDate, formatCurrency } from "@/lib/utils";

type MaterialRow = {
  name: string;
  reference: string;
  category: { name: string };
  brand: string | null;
  status: string;
  location: string | null;
  purchaseDate: string | null;
  value: string | number | null;
};

/** Génère et télécharge un export PDF de l'inventaire (jsPDF + autoTable). */
export function exportMaterialsToPdf(materials: MaterialRow[]) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("ICONU Drougri — Inventaire du matériel", 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Généré le ${formatDate(new Date())}`, 14, 24);

  autoTable(doc, {
    startY: 30,
    head: [["Nom", "Référence", "Catégorie", "État", "Localisation", "Valeur"]],
    body: materials.map((m) => [
      m.name,
      m.reference,
      m.category.name,
      m.status,
      m.location ?? "—",
      formatCurrency(m.value as any),
    ]),
    headStyles: { fillColor: [15, 98, 254] },
    styles: { fontSize: 9 },
  });

  doc.save("inventaire-iconu-drougri.pdf");
}

/** Génère et télécharge un export Excel de l'inventaire (SheetJS). */
export function exportMaterialsToExcel(materials: MaterialRow[]) {
  const rows = materials.map((m) => ({
    Nom: m.name,
    Référence: m.reference,
    Catégorie: m.category.name,
    Marque: m.brand ?? "",
    État: m.status,
    Localisation: m.location ?? "",
    "Date d'achat": m.purchaseDate ? formatDate(m.purchaseDate) : "",
    Valeur: m.value ?? "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Inventaire");
  XLSX.writeFile(workbook, "inventaire-iconu-drougri.xlsx");
}

/** Télécharge l'export CSV généré côté serveur. */
export function exportMaterialsToCsv() {
  window.location.href = "/api/reports?format=csv";
}
