"use client";

import { useEffect, useState } from "react";
import { Boxes, CheckCircle2, ArrowLeftRight, Wrench, ShieldAlert, Clock } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import CategoryChart from "@/components/dashboard/CategoryChart";
import StatusChart from "@/components/dashboard/StatusChart";
import RecentActivity from "@/components/dashboard/RecentActivity";
import { formatDate } from "@/lib/utils";

interface DashboardData {
  stats: { total: number; available: number; borrowed: number; maintenance: number };
  byCategory: { name: string; color: string | null; count: number }[];
  recentActivity: any[];
  notifications: {
    warrantyAlerts: { id: string; name: string; warrantyEnd: string }[];
    lateLoans: { id: string; material: { name: string }; employee: { firstName: string; lastName: string } }[];
  };
}

/**
 * Tableau de bord principal : statistiques clés, graphiques, notifications
 * (garanties expirées, retards de retour) et flux d'activité récente.
 */
export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-24 text-center text-sm text-slate-400">Chargement du tableau de bord...</div>;
  }

  if (!data) {
    return <div className="py-24 text-center text-sm text-red-500">Impossible de charger les données.</div>;
  }

  const notificationCount = data.notifications.warrantyAlerts.length + data.notifications.lateLoans.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Tableau de bord</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Vue d'ensemble du parc matériel ICONU Drougri.
        </p>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total matériel" value={data.stats.total} icon={Boxes} accent="primary" />
        <StatCard label="Disponibles" value={data.stats.available} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Empruntés" value={data.stats.borrowed} icon={ArrowLeftRight} accent="primary" />
        <StatCard label="En maintenance" value={data.stats.maintenance} icon={Wrench} accent="amber" />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CategoryChart data={data.byCategory} />
        <StatusChart
          available={data.stats.available}
          borrowed={data.stats.borrowed}
          maintenance={data.stats.maintenance}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Notifications */}
        <div className="card p-5 lg:col-span-1">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <ShieldAlert size={16} className="text-amber-500" /> Notifications ({notificationCount})
          </h3>

          {notificationCount === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">Aucune alerte pour le moment.</p>
          ) : (
            <ul className="space-y-3">
              {data.notifications.warrantyAlerts.map((m) => (
                <li key={m.id} className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                  Garantie de <span className="font-medium">{m.name}</span> expirant le {formatDate(m.warrantyEnd)}
                </li>
              ))}
              {data.notifications.lateLoans.map((l) => (
                <li key={l.id} className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  <Clock size={14} className="mt-0.5 shrink-0" />
                  <span>
                    Retour en retard : <span className="font-medium">{l.material.name}</span> ({l.employee.firstName}{" "}
                    {l.employee.lastName})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Activité récente */}
        <div className="lg:col-span-2">
          <RecentActivity items={data.recentActivity} />
        </div>
      </div>
    </div>
  );
}
