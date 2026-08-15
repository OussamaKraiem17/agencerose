import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { biens } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/disponibilite")({
  head: () => ({
    meta: [
      { title: "DisponibilitÃ© â€” Agence Rose CRM" },
      { name: "description", content: "Suivi des confirmations propriÃ©taires et biens Ã  reconfirmer." },
      { property: "og:title", content: "DisponibilitÃ© â€” Agence Rose CRM" },
      { property: "og:description", content: "Suivi des confirmations propriÃ©taires et biens Ã  reconfirmer." },
    ],
  }),
  component: Vue,
});


const SEUIL = new Date("2026-07-25");

function Vue() {
  const dispo = biens.filter((b) => b.disponibilite === "Disponible" || b.disponibilite === "Ã€ confirmer");
  const aReconfirmer = dispo.filter((b) => new Date(b.derniereConfirmation) < SEUIL || b.disponibilite === "Ã€ confirmer");

  return (
    <Page>
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi label="Biens disponibles" value={String(biens.filter((b) => b.disponibilite === "Disponible").length)} tone="vert" />
        <Kpi label="Ã€ reconfirmer" value={String(aReconfirmer.length)} detail="Confirmation de plus de 12 jours" tone="rouge" />
        <Kpi label="RÃ©servÃ©s ou pris" value={String(biens.filter((b) => b.disponibilite === "RÃ©servÃ©" || b.disponibilite === "Pris").length)} />
      </div>
      <TableCard
        titre="Biens Ã  confirmer auprÃ¨s des propriÃ©taires"
        sousTitre="Alerte si la derniÃ¨re confirmation date de plus de 12 jours"
        recherche="Rechercher un bienâ€¦"
        lignes={dispo}
        ligneClass={(b) => (new Date(b.derniereConfirmation) < SEUIL || b.disponibilite === "Ã€ confirmer" ? "bg-primary/6" : undefined)}
        colonnes={[
          col.texte("Bien", (b) => <span className="font-semibold">{b.nom}</span>),
          col.texte("Commune", (b) => b.commune),
          col.argent("Prix", (b) => b.prix),
          col.badge("DisponibilitÃ©", (b) => b.disponibilite),
          col.date("DerniÃ¨re confirmation", (b) => b.derniereConfirmation),
          col.texte("Alerte", (b) =>
            new Date(b.derniereConfirmation) < SEUIL || b.disponibilite === "Ã€ confirmer" ? (
              <StatusBadge value="Ã€ confirmer" />
            ) : (
              <StatusBadge value="Complet" />
            ),
          ),
          col.texte("PropriÃ©taire", (b) => b.proprietaire + " Â· " + b.proprietaireTel, "text-muted-foreground"),
          col.texte("Actions", () => <Btn variant="outline">Confirmer</Btn>),
        ]}
      />
    </Page>
  );
}

