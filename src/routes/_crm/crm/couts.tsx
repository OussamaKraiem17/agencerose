import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { couts } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/couts")({
  head: () => ({
    meta: [
      { title: "CoÃ»ts â€” Agence Rose CRM" },
      { name: "description", content: "DÃ©penses opÃ©rationnelles : transport, marketing, visites, commissions." },
      { property: "og:title", content: "CoÃ»ts â€” Agence Rose CRM" },
      { property: "og:description", content: "DÃ©penses opÃ©rationnelles : transport, marketing, visites, commissions." },
    ],
  }),
  component: Vue,
});


function Vue() {
  const total = couts.reduce((s, c) => s + c.montant, 0);
  const aout = couts.filter((c) => c.date.startsWith("2026-08"));

  return (
    <Page>
      <div className="grid gap-3 sm:grid-cols-4">
        <Kpi label="CoÃ»ts du mois" value={usd(aout.reduce((s, c) => s + c.montant, 0))} detail="AoÃ»t 2026" tone="rouge" />
        <Kpi label="Total enregistrÃ©" value={usd(total)} />
        <Kpi label="Marketing" value={usd(couts.filter((c) => c.categorie === "Marketing").reduce((s, c) => s + c.montant, 0))} tone="or" />
        <Kpi label="PayÃ© en espÃ¨ces" value={usd(couts.filter((c) => c.methode === "EspÃ¨ces").reduce((s, c) => s + c.montant, 0))} />
      </div>
      <TableCard
        titre="Journal des dÃ©penses"
        recherche="Rechercher une dÃ©penseâ€¦"
        filtres={<><Chip actif>Toutes</Chip><Chip>Transport</Chip><Chip>Marketing</Chip><Chip>Visites terrain</Chip></>}
        action={<Btn variant="primary">Ajouter un coÃ»t</Btn>}
        lignes={couts}
        colonnes={[
          col.date("Date", (c) => c.date),
          col.texte("CatÃ©gorie", (c) => c.categorie),
          col.texte("Description", (c) => <span className="font-medium">{c.description}</span>),
          col.argent("Montant", (c) => c.montant),
          col.texte("MÃ©thode", (c) => c.methode, "text-muted-foreground"),
        ]}
      />
    </Page>
  );
}

