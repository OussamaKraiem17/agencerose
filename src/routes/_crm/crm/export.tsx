import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { tablesExportables } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/export")({
  head: () => ({
    meta: [
      { title: "Export de donnÃ©es â€” Agence Rose CRM" },
      { name: "description", content: "Export Excel ou CSV de chaque table du CRM." },
      { property: "og:title", content: "Export de donnÃ©es â€” Agence Rose CRM" },
      { property: "og:description", content: "Export Excel ou CSV de chaque table du CRM." },
    ],
  }),
  component: Vue,
});


function Vue() {
  return (
    <Page>
      <TableCard
        titre="Tables exportables"
        sousTitre="Aucune donnée disponible à exporter"
        lignes={tablesExportables}
        colonnes={[
          col.texte("Table", (t) => <span className="font-semibold">{t.nom}</span>),
          col.texte("Lignes", (t) => <span className="num">{t.lignes}</span>),
          col.texte("Contenu", (t) => t.description, "text-muted-foreground"),
          col.texte("Export", () => (
            <div className="flex gap-1.5">
              <Btn variant="primary">Excel</Btn>
              <Btn variant="outline">CSV</Btn>
            </div>
          )),
        ]}
      />
    </Page>
  );
}

