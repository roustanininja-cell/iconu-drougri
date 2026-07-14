"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS: Record<string, string> = {
  Disponible: "#10B981",
  Emprunté: "#0F62FE",
  "En maintenance": "#F59E0B",
};

/** Répartition du matériel par statut (graphique en anneau). */
export default function StatusChart({
  available,
  borrowed,
  maintenance,
}: {
  available: number;
  borrowed: number;
  maintenance: number;
}) {
  const data = [
    { name: "Disponible", value: available },
    { name: "Emprunté", value: borrowed },
    { name: "En maintenance", value: maintenance },
  ];

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Répartition par statut</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={3}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E5E9F0", fontSize: 13 }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
