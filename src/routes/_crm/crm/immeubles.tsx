import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { immeubles, unites } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/immeubles")({
  head: () => ({
    meta: [
      { title: "Immeubles et unitÃ©s â€” Agence Rose CRM" },
      { name: "description", content: "Gestion multi-unitÃ©s : immeubles, rÃ©partition et unitÃ©s dÃ©taillÃ©es." },
      { property: "og:title", content: "Immeubles et unitÃ©s â€” Agence Rose CRM" },
      { property: "og:description", content: "Gestion multi-unitÃ©s : immeubles, rÃ©partition et unitÃ©s dÃ©taillÃ©es." },
    ],
  }),
  component: Vue,
});


function Vue() {
  return (
    <Page>
      {immeubles.map((im) => (
        <Card
          key={im.id}
          titre={im.nom + " â€” " + im.totalUnites + " unitÃ©s Â· " + im.etages + " Ã©tages"}
          sousTitre={im.proprietaire + " Â· " + im.localisation + " Â· " + im.transaction}
          action={<StatusBadge value={im.statutDocuments} />}
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 py-3 sm:grid-cols-4">
            <Field label="RÃ©partition" value={im.repartition} />
            <Field label="Ã‰quipements" value={im.equipements} />
            <Field label="Transaction" value={im.transaction} />
            <Field label="Documents" value={<StatusBadge value={im.statutDocuments} />} />
          </div>
          <table className="w-full border-collapse text-[12.5px]">
            <thead>
              <tr>
                {["NumÃ©ro", "Ã‰tage", "Type", "Ch.", "SdB", "Surface", "Prix", "MeublÃ©", "DisponibilitÃ©", "Client assignÃ©", "Notes"].map((h) => (
                  <th key={h} className="border-y border-border bg-muted/50 px-3 py-1.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {unites.filter((u) => u.immeubleId === im.id).map((u) => (
                <tr key={u.id} className="hover:bg-accent/40">
                  <td className="border-b border-border/70 px-3 py-2 font-semibold">{u.numero}</td>
                  <td className="num border-b border-border/70 px-3 py-2">{u.etage}</td>
                  <td className="border-b border-border/70 px-3 py-2">{u.type}</td>
                  <td className="num border-b border-border/70 px-3 py-2">{u.chambres}</td>
                  <td className="num border-b border-border/70 px-3 py-2">{u.sdb}</td>
                  <td className="num border-b border-border/70 px-3 py-2">{u.surface} mÂ²</td>
                  <td className="num border-b border-border/70 px-3 py-2 font-semibold">{usd(u.prix)}</td>
                  <td className="border-b border-border/70 px-3 py-2">{u.meuble}</td>
                  <td className="border-b border-border/70 px-3 py-2"><StatusBadge value={u.disponibilite} /></td>
                  <td className="border-b border-border/70 px-3 py-2">{u.clientAssigne}</td>
                  <td className="border-b border-border/70 px-3 py-2 text-muted-foreground">{u.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ))}
    </Page>
  );
}

