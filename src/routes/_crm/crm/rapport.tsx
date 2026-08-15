import { createFileRoute } from "@tanstack/react-router";
import { Card, Kpi, Page } from "@/components/crm/blocks";
import { usd } from "@/components/crm/primitives";
import { clients, dealsConclus, followUps, revenus } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/rapport")({
  head: () => ({ meta: [{ title: "Rapport hebdomadaire — Agence Rose CRM" }] }),
  component: RapportPage,
});

function RapportPage() {
  const commissions = revenus.reduce((total, revenu) => total + revenu.commissions, 0);
  const visites = followUps.filter((suivi) => suivi.type === "Visite" && suivi.statut === "Fait").length;

  return (
    <Page>
      <Card titre="Rapport d'activité" sousTitre="Les indicateurs apparaîtront lorsque le CRM contiendra des données réelles.">
        <div className="grid gap-3 px-4 py-4 sm:grid-cols-4">
          <Kpi label="Leads" value={String(clients.length)} tone="rouge" />
          <Kpi label="Visites réalisées" value={String(visites)} tone="or" />
          <Kpi label="Deals conclus" value={String(dealsConclus.length)} tone="vert" />
          <Kpi label="Commissions" value={usd(commissions)} />
        </div>
        <div className="border-t border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Aucun fait marquant ou point de blocage enregistré.
        </div>
      </Card>
    </Page>
  );
}
