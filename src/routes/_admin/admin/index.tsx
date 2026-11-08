import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, RefreshCw, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { PageHeader, Panneau, Pastille, StatCard } from "@/components/admin/kit";
import { getAdminDashboard, type AdminDashboard } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/")({
  head: () => ({
    meta: [
      { title: "Tableau de bord — Administration Agence Rose" },
      {
        name: "description",
        content: "Vue complète et en temps réel de toute la plateforme Agence Rose.",
      },
    ],
  }),
  component: Dashboard,
});

const number = (value: number) => new Intl.NumberFormat("fr-FR").format(value);
const money = (value: number, currency: "USD" | "CDF") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(
    value,
  );

function Dashboard() {
  const query = useQuery({
    queryKey: ["admin", "dashboard", 30],
    queryFn: () => getAdminDashboard(30),
    refetchInterval: 60_000,
  });

  if (query.isLoading) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Chargement de toutes les données de la plateforme…
      </div>
    );
  }

  if (query.error || !query.data) {
    return (
      <Panneau className="mx-auto mt-12 max-w-xl p-6 text-center">
        <AlertTriangle className="mx-auto size-8 text-primary" />
        <h1 className="mt-3 font-display text-lg font-bold">Dashboard indisponible</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Vérifiez que le backend est démarré et que le compte connecté possède le rôle ADMIN ou
          SUPER_ADMIN.
        </p>
        <Button className="mt-4" onClick={() => query.refetch()}>
          <RefreshCw className="size-4" /> Réessayer
        </Button>
      </Panneau>
    );
  }

  return (
    <DashboardContent data={query.data} refreshing={query.isFetching} refresh={query.refetch} />
  );
}

function DashboardContent({
  data,
  refreshing,
  refresh,
}: {
  data: AdminDashboard;
  refreshing: boolean;
  refresh: () => unknown;
}) {
  const p = data.properties;
  const u = data.users;
  const a = data.agencies;
  const crm = data.crm;
  const totalAlerts = p.pending + a.pending;
  const trend = data.weeklyPublications.map((entry) => ({
    semaine: entry.week,
    biens: entry.count,
  }));
  const alerts = buildAlerts(data);

  return (
    <>
      <PageHeader
        titre="Tableau de bord global"
        code="ADM-001"
        description={`Toutes les données de la plateforme · actualisé ${new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(data.generatedAt))}`}
        actions={
          <>
            <Pastille ton={totalAlerts > 0 ? "rouge" : "vert"}>
              <AlertTriangle className="size-3" /> {number(totalAlerts)} actions à traiter
            </Pastille>
            <Button size="sm" variant="outline" disabled={refreshing} onClick={refresh}>
              <RefreshCw className={refreshing ? "size-3.5 animate-spin" : "size-3.5"} /> Actualiser
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        <StatCard
          label="Biens au total"
          valeur={number(p.total)}
          detail={`${number(p.publishedThisPeriod)} publiés sur 30 jours`}
        />
        <StatCard
          label="Biens actifs"
          valeur={number(p.active)}
          detail={`${p.total ? Math.round((p.active / p.total) * 100) : 0} % du parc`}
          ton="vert"
        />
        <StatCard
          label="À valider"
          valeur={number(p.pending)}
          detail="Toutes files de modération"
          ton="rouge"
        />
        <StatCard
          label="Biens suspendus"
          valeur={number(p.suspended)}
          detail="Intervention requise"
          ton={p.suspended ? "orange" : "neutre"}
        />
        <StatCard
          label="Doublons"
          valeur={number(p.duplicates)}
          detail="Biens liés à un original"
          ton={p.duplicates ? "rouge" : "neutre"}
        />
        <StatCard
          label="Validation moyenne"
          valeur={`${number(p.averageValidationHours)} h`}
          detail="Délai sur les 500 derniers biens"
          ton={p.averageValidationHours > 24 ? "rouge" : "vert"}
        />

        <StatCard
          label="Utilisateurs"
          valeur={number(u.total)}
          detail={`${number(u.newThisPeriod)} nouveaux sur 30 jours`}
        />
        <StatCard
          label="Utilisateurs actifs"
          valeur={number(u.active)}
          detail={`${number(u.internal)} membres internes`}
          ton="vert"
        />
        <StatCard
          label="Agences"
          valeur={number(a.total)}
          detail={`${number(a.active)} partenaires actives`}
        />
        <StatCard
          label="Partenariats en attente"
          valeur={number(a.pending)}
          detail={`${number(a.expiringSoon)} contrats expirent bientôt`}
          ton={a.pending ? "orange" : "neutre"}
        />
        <StatCard label="Leads" valeur={number(crm.leads)} detail="30 derniers jours" />
        <StatCard
          label="Conversion"
          valeur={`${number(crm.conversionRate)} %`}
          detail={`${number(crm.wonDeals)} deals gagnés`}
          ton="vert"
        />

        <StatCard
          label="Rendez-vous"
          valeur={number(crm.appointments)}
          detail={`${number(crm.completedAppointments)} réalisés`}
        />
        <StatCard
          label="Revenu USD"
          valeur={money(data.finance.revenue.USD, "USD")}
          detail="Paiements reçus sur 30 jours"
          ton="vert"
        />
        <StatCard
          label="Revenu CDF"
          valeur={money(data.finance.revenue.CDF, "CDF")}
          detail={`${number(data.finance.pendingInvoices)} factures à encaisser`}
          ton="vert"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panneau className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold">Biens publiés par semaine</h2>
            <Pastille ton="vert">
              <TrendingUp className="size-3" /> 10 dernières semaines
            </Pastille>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis dataKey="semaine" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                <Tooltip formatter={(value) => [`${value} biens`, "Publiés"]} />
                <Area
                  type="monotone"
                  dataKey="biens"
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  fill="var(--color-primary)"
                  fillOpacity={0.15}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panneau>

        <Panneau className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border bg-primary/5 px-4 py-3">
            <AlertTriangle className="size-4 text-primary" />
            <h2 className="font-display text-sm font-bold text-primary">Alertes prioritaires</h2>
          </div>
          {alerts.length ? (
            <ul className="divide-y divide-border">
              {alerts.map((alert) => (
                <li key={`${alert.to}-${alert.title}`}>
                  <Link
                    to={alert.to}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-secondary/60"
                  >
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold leading-snug">
                        {alert.title}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {alert.detail}
                      </span>
                    </span>
                    <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-6 text-center text-sm text-muted-foreground">
              Aucune alerte prioritaire.
            </p>
          )}
        </Panneau>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <DashboardList
          title="Annonces urgentes"
          to="/admin/annonces"
          empty="Aucune annonce en attente"
          items={data.attention.pendingProperties.map((property) => ({
            id: property.id,
            title: property.title,
            detail: `${property.reference} · ${property.status}`,
          }))}
        />
        <DashboardList
          title="Demandes agences"
          to="/admin/partenariats"
          empty="Aucun partenariat en attente"
          items={data.attention.partnershipRequests.map((agency) => ({
            id: agency.id,
            title: agency.name,
            detail: agency.partnershipStatus,
          }))}
        />
      </div>

      <Panneau className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="font-display text-sm font-bold">Activité récente de la plateforme</h2>
            <p className="text-[11px] text-muted-foreground">
              Les 10 dernières actions enregistrées dans le journal d'audit
            </p>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link to="/admin/audit">Journal complet</Link>
          </Button>
        </div>
        {data.recentActivity.length ? (
          <div className="divide-y divide-border">
            {data.recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-[12px]"
              >
                <Pastille ton="info">{activity.entityType}</Pastille>
                <span className="min-w-0 flex-1 font-semibold">{activity.action}</span>
                <span className="text-muted-foreground">
                  {activity.actor
                    ? `${activity.actor.firstName} ${activity.actor.lastName}`
                    : "Système"}
                </span>
                <span className="text-muted-foreground">
                  {new Intl.DateTimeFormat("fr-FR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(activity.createdAt))}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Aucune activité enregistrée.
          </p>
        )}
      </Panneau>
    </>
  );
}

function DashboardList({
  title,
  to,
  empty,
  items,
}: {
  title: string;
  to: string;
  empty: string;
  items: Array<{ id: string; title: string; detail: string }>;
}) {
  return (
    <Panneau className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <h2 className="font-display text-sm font-bold">{title}</h2>
        <Link to={to} className="text-[11px] font-semibold text-primary hover:underline">
          Tout voir
        </Link>
      </div>
      {items.length ? (
        <div className="divide-y divide-border">
          {items.map((item) => (
            <div key={item.id} className="px-3 py-2.5">
              <p className="truncate text-[12px] font-semibold">{item.title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="p-4 text-center text-[12px] text-muted-foreground">{empty}</p>
      )}
    </Panneau>
  );
}

function buildAlerts(data: AdminDashboard) {
  const alerts: Array<{ title: string; detail: string; to: string }> = [];
  if (data.properties.pending)
    alerts.push({
      title: `${number(data.properties.pending)} annonces à valider`,
      detail: "File de modération",
      to: "/admin/annonces",
    });
  if (data.agencies.pending)
    alerts.push({
      title: `${number(data.agencies.pending)} partenariats en attente`,
      detail: "Dossiers agences à examiner",
      to: "/admin/partenariats",
    });
  if (data.agencies.expiringSoon)
    alerts.push({
      title: `${number(data.agencies.expiringSoon)} contrats expirent bientôt`,
      detail: "Échéance dans moins de 45 jours",
      to: "/admin/agences",
    });
  return alerts;
}
