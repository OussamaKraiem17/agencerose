import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { dealsConclus, revenus } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/revenus")({
  head: () => ({
    meta: [
      { title: "Revenus â€” Agence Rose CRM" },
      { name: "description", content: "Commissions perÃ§ues mois par mois et cumul annuel." },
      { property: "og:title", content: "Revenus â€” Agence Rose CRM" },
      { property: "og:description", content: "Commissions perÃ§ues mois par mois et cumul annuel." },
    ],
  }),
  component: Vue,
});


function Vue() {
  const cumul = revenus.reduce((s, r) => s + r.commissions, 0);
  const mois = revenus[revenus.length - 1];
  const enAttente = dealsConclus.filter((d) => d.paiement === "En attente").reduce((s, d) => s + d.commission, 0);
  const max = Math.max(...revenus.map((r) => r.commissions), 1);

  return (
    <Page>
      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi label="Revenu du mois" value={usd(mois?.commissions ?? 0)} detail={mois?.libelle ?? "Aucune donnée"} tone="vert" />
        <Kpi label="Cumul annuel" value={usd(cumul)} tone="or" />
        <Kpi label="EncaissÃ©" value={usd(revenus.reduce((s, r) => s + r.encaisse, 0))} />
        <Kpi label="En attente" value={usd(enAttente)} tone="rouge" />
      </div>
      <Card titre="Commissions mensuelles" sousTitre="Volume traitÃ© et commissions perÃ§ues">
        <div className="space-y-2 px-4 py-3">
          {revenus.map((r) => (
            <div key={r.mois} className="flex items-center gap-3">
              <div className="w-[150px] shrink-0 text-[12px] font-medium">{r.libelle}</div>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary/80" style={{ width: (r.commissions / max) * 100 + "%" }} />
              </div>
              <div className="num w-[90px] text-right text-[12px] font-semibold">{usd(r.commissions)}</div>
            </div>
          ))}
        </div>
      </Card>
      <TableCard
        titre="DÃ©tail mensuel"
        lignes={revenus.map((r) => ({ ...r, id: r.mois }))}
        colonnes={[
          col.texte("Mois", (r) => <span className="font-semibold">{r.libelle}</span>),
          col.texte("Deals conclus", (r) => <span className="num">{r.dealsConclus}</span>),
          col.argent("Volume traitÃ©", (r) => r.volume),
          col.argent("Commissions", (r) => r.commissions),
          col.argent("EncaissÃ©", (r) => r.encaisse),
          col.texte("Reste Ã  encaisser", (r) => <span className="num">{usd(r.commissions - r.encaisse)}</span>),
        ]}
      />
    </Page>
  );
}

