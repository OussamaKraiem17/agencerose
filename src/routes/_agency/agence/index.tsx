import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Building2, Inbox, Target, Layers } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Pill, QuotaBar, ScoreBadge, SectionCard } from "@/features/agency/components/ui";
import { getAgencyDashboard } from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/")({ component: Dashboard });

const dateTime = (value: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
const initials = (value: string) =>
  value
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function KpiCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Inbox;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-4" />
        </span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="mt-3 font-display text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function Dashboard() {
  const query = useQuery({
    queryKey: ["agency", "dashboard", "30d"],
    queryFn: () => getAgencyDashboard("30d"),
  });
  if (query.isLoading)
    return <div className="p-6 text-sm text-muted-foreground">Chargement du tableau de bord…</div>;
  if (query.error || !query.data)
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Impossible de charger les données du tableau de bord.
      </div>
    );
  const { kpis, recentLeads, lowQualityProperties } = query.data;
  const quota = kpis.quotas.listings;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Building2}
          label="Annonces actives"
          value={String(kpis.activeListings)}
          detail="Portefeuille publié de l'agence"
        />
        <KpiCard
          icon={Inbox}
          label="Leads sur la période"
          value={String(kpis.leads)}
          detail="Depuis les 30 derniers jours"
        />
        <KpiCard
          icon={Target}
          label="Taux de conversion"
          value={`${kpis.conversionRate.toLocaleString("fr-FR")} %`}
          detail="Deals gagnés / leads"
        />
        <div className="rounded-2xl border bg-card p-4 shadow-card">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Layers className="size-4" />
            </span>
            <span className="text-sm text-muted-foreground">Quota d'annonces</span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tabular-nums">
            {quota.used}
            <span className="text-base font-semibold text-muted-foreground"> / {quota.limit}</span>
          </p>
          <div className="mt-3">
            <QuotaBar libelle="Annonces publiées" utilise={quota.used} total={quota.limit || 1} />
          </div>
        </div>
      </div>
      <div>
        <SectionCard
          titre="Derniers leads reçus"
          description="Les 5 demandes les plus récentes"
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/agence/leads">
                Tous les leads <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          }
        >
          <div className="divide-y">
            {recentLeads.map((lead) => {
              const name = lead.fullName || lead.email || lead.phone || "Contact";
              return (
                <div key={lead.id} className="flex items-center gap-3 py-2.5">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-muted text-xs font-semibold">
                      {initials(name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {lead.property?.reference} — {lead.property?.title ?? "Demande générale"}
                    </p>
                  </div>
                  <span className="hidden text-xs text-muted-foreground md:block">
                    {dateTime(lead.createdAt)}
                  </span>
                  <Pill tone="info">Nouveau</Pill>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
      <SectionCard
        titre="Annonces à faible score de qualité"
        description="Complétez ces fiches pour améliorer leur visibilité"
        action={
          <Button asChild size="sm">
            <Link to="/agence/annonces">Corriger les annonces</Link>
          </Button>
        }
      >
        <div className="divide-y">
          {lowQualityProperties.map((property) => (
            <div key={property.id} className="flex flex-wrap items-center gap-3 py-2.5">
              <img
                src={property.media?.[0]?.url ?? "/favicon.svg"}
                alt=""
                className="size-11 rounded-lg border object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{property.title}</p>
                <p className="text-xs text-muted-foreground">
                  {property.reference} ·{" "}
                  {property.commune ?? property.city ?? "Localisation inconnue"}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">Rapport qualité disponible</span>
              <ScoreBadge score={property.qualityScore ?? 0} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
