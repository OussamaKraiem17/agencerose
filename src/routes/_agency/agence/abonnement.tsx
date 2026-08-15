import { createFileRoute } from "@tanstack/react-router";
import { Check, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pill, QuotaBar, SectionCard } from "@/features/agency/components/ui";

export const Route = createFileRoute("/_agency/agence/abonnement")({ component: SubscriptionPage });
function SubscriptionPage() {
  return <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
    <SectionCard titre="Plan de l'agence" description="Gérez les limites et la facturation"><div className="flex items-center justify-between rounded-lg border p-4"><div><Pill tone="primary">Plan actif</Pill><h2 className="mt-2 font-display text-xl font-bold">Pro</h2><p className="text-sm text-muted-foreground">249 $ / mois</p></div><CreditCard className="size-8 text-primary" /></div><div className="mt-5 space-y-4"><QuotaBar libelle="Annonces" utilise={14} total={25} /><QuotaBar libelle="Utilisateurs" utilise={5} total={8} /><QuotaBar libelle="Leads mensuels" utilise={168} total={200} /></div></SectionCard>
    <SectionCard titre="Fonctionnalités incluses"><div className="space-y-3">{["25 annonces actives", "8 utilisateurs", "Statistiques avancées", "Import et export", "Publication accélérée"].map((item) => <p key={item} className="flex items-center gap-2 text-sm"><Check className="size-4 text-success" />{item}</p>)}<Button variant="outline" className="mt-3 w-full">Changer de plan</Button></div></SectionCard>
  </div>;
}
