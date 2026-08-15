import { createFileRoute } from "@tanstack/react-router";
import { Rocket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Pill, SectionCard } from "@/features/agency/components/ui";

export const Route = createFileRoute("/_agency/agence/visibilite")({ component: VisibilityPage });
const offers = [
  { name: "Remontée", detail: "Replace l'annonce en tête des résultats", price: "13 $" },
  { name: "Vedette", detail: "Badge et mise en avant pendant 30 jours", price: "180 $" },
  { name: "Page d'accueil", detail: "Placement premium pendant 14 jours", price: "320 $" },
];
function VisibilityPage() {
  return <SectionCard titre="Visibilité premium" description="Mettez en avant les annonces prioritaires"><div className="grid gap-3 md:grid-cols-3">{offers.map((offer) => <div key={offer.name} className="rounded-lg border p-4"><div className="flex items-center justify-between"><Rocket className="size-5 text-primary" /><Pill tone="gold">{offer.price}</Pill></div><h2 className="mt-4 font-display text-sm font-bold">{offer.name}</h2><p className="mt-1 min-h-10 text-xs text-muted-foreground">{offer.detail}</p><Button className="mt-4 w-full" size="sm" onClick={() => toast(`${offer.name} sélectionnée`)}>Créer une campagne</Button></div>)}</div></SectionCard>;
}
