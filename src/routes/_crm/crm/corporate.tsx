import { createFileRoute } from "@tanstack/react-router";
import { TableCard, col } from "@/components/crm/TableCard";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Btn, Card, Chip, Field, Kpi, Page } from "@/components/crm/blocks";
import { corporates } from "@/features/crm/data";

export const Route = createFileRoute("/_crm/crm/corporate")({
  head: () => ({
    meta: [
      { title: "Clients corporate â€” Agence Rose CRM" },
      { name: "description", content: "SociÃ©tÃ©s, ambassades et ONG : besoins par type de chambre et Ã©chÃ©ances." },
      { property: "og:title", content: "Clients corporate â€” Agence Rose CRM" },
      { property: "og:description", content: "SociÃ©tÃ©s, ambassades et ONG : besoins par type de chambre et Ã©chÃ©ances." },
    ],
  }),
  component: Vue,
});


function Vue() {
  return (
    <Page>
      <div className="grid gap-4">
        {corporates.map((c) => (
          <Card
            key={c.id}
            titre={c.societe + " â€” " + c.appartementsRequis + " appartements requis"}
            sousTitre={c.contact + " Â· " + c.telephone + " Â· emmÃ©nagement " + dateFr(c.emmenagement)}
            action={<Btn variant="outline">Envoyer des options</Btn>}
          >
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 px-4 py-3 sm:grid-cols-4">
              <Field label="Client" value={c.client} />
              <Field label="Localisations prÃ©fÃ©rÃ©es" value={c.localisations} />
              <Field label="MeublÃ©" value={c.meuble} />
              <Field label="Groupe Ã©lectrogÃ¨ne" value={c.groupeElectrogene} />
              <Field label="Parking" value={c.parking} />
              <Field label="Notes" value={c.notes} />
            </div>
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr>
                  {["Type de chambre", "UnitÃ©s", "Budget min", "Budget max", "Statut"].map((h) => (
                    <th key={h} className="border-y border-border bg-muted/50 px-3 py-1.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.lignes.map((l, i) => (
                  <tr key={i} className="hover:bg-accent/40">
                    <td className="border-b border-border/70 px-3 py-2 font-medium">{l.typeChambre}</td>
                    <td className="num border-b border-border/70 px-3 py-2">{l.unites}</td>
                    <td className="num border-b border-border/70 px-3 py-2">{usd(l.budgetMin)}</td>
                    <td className="num border-b border-border/70 px-3 py-2">{usd(l.budgetMax)}</td>
                    <td className="border-b border-border/70 px-3 py-2"><StatusBadge value={l.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ))}
      </div>
    </Page>
  );
}

