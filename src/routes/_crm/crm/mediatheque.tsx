import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { medias } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/mediatheque")({
  head: () => ({
    meta: [
      { title: "MÃ©diathÃ¨que â€” Agence Rose CRM" },
      { name: "description", content: "Photos, vidÃ©os, visites virtuelles et documents liÃ©s aux biens." },
      { property: "og:title", content: "MÃ©diathÃ¨que â€” Agence Rose CRM" },
      { property: "og:description", content: "Photos, vidÃ©os, visites virtuelles et documents liÃ©s aux biens." },
    ],
  }),
  component: Vue,
});


function Vue() {
  return (
    <Page>
      <TableCard
        titre={medias.length + " fichiers"}
        sousTitre="Liens externes centralisÃ©s par bien"
        recherche="Rechercher un fichier, un bienâ€¦"
        filtres={<><Chip actif>Tous</Chip><Chip>Photo</Chip><Chip>VidÃ©o</Chip><Chip>Visite virtuelle</Chip><Chip>Document</Chip></>}
        action={<Btn variant="primary">Ajouter un mÃ©dia</Btn>}
        lignes={medias}
        colonnes={[
          col.texte("Bien concernÃ©", (m) => <span className="font-semibold">{m.bien}</span>),
          col.texte("Type de fichier", (m) => m.typeFichier),
          col.texte("CatÃ©gorie", (m) => m.categorie),
          col.texte("Lien", (m) => <span className="num text-primary">{m.lien}</span>, "max-w-[280px] truncate"),
          col.texte("Description", (m) => m.description, "text-muted-foreground"),
        ]}
      />
    </Page>
  );
}

