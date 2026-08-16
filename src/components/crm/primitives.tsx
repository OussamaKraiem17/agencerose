import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const tones: Record<string, string> = {
  neutre: "bg-muted text-muted-foreground border-border",
  rouge: "bg-primary/10 text-primary border-primary/25",
  or: "bg-gold/15 text-gold-foreground border-gold/40 dark:text-gold",
  vert: "bg-success/12 text-success border-success/30",
  bleu: "bg-chart-4/12 text-chart-4 border-chart-4/25",
  sombre: "bg-foreground/8 text-foreground border-foreground/15",
};

export function Pill({
  children,
  tone = "neutre",
  className,
}: {
  children: ReactNode;
  tone?: string | undefined;
  className?: string | undefined;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-4",
        tones[tone] ?? tones["neutre"],
        className,
      )}
    >
      {children}
    </span>
  );
}

const map: Record<string, string> = {
  // priorités
  Chaud: "rouge",
  Tiède: "or",
  Froid: "bleu",
  // urgence
  Immédiat: "rouge",
  "Cette semaine": "or",
  "Ce mois": "bleu",
  Flexible: "neutre",
  // disponibilité
  Disponible: "vert",
  "À confirmer": "or",
  Réservé: "bleu",
  Pris: "neutre",
  "En négociation": "rouge",
  // statuts follow-up
  "À faire": "bleu",
  "En retard": "rouge",
  Fait: "vert",
  Reporté: "neutre",
  // documents / contrats
  Complet: "vert",
  Incomplet: "or",
  "En attente": "or",
  Manquant: "rouge",
  Signé: "vert",
  Envoyé: "bleu",
  "En rédaction": "or",
  "Pas de contrat": "rouge",
  Expiré: "rouge",
  "À renouveler": "or",
  // fiabilité
  Haute: "vert",
  Moyenne: "or",
  Faible: "rouge",
  // paiements
  Reçu: "vert",
  Clôturé: "vert",
  "En cours de facturation": "or",
  // étapes
  Nouveau: "bleu",
  Contacté: "bleu",
  "Besoin d'options": "or",
  "Options envoyées": "or",
  "Visite planifiée": "bleu",
  "Visite faite": "bleu",
  Négociation: "rouge",
  "Accord envoyé": "or",
  "Paiement en attente": "rouge",
  "Conclu gagné": "vert",
  "Conclu perdu": "sombre",
  "En pause": "neutre",
  // réponses matching
  Intéressé: "vert",
  "Veut visiter": "vert",
  "Pas intéressé": "sombre",
  "Sans réponse": "or",
  Converti: "vert",
  Rejeté: "sombre",
  Validé: "vert",
  "À sourcer": "or",
  "Visites en cours": "bleu",
};

export function StatusBadge({
  value,
  className,
}: {
  value: string;
  className?: string | undefined;
}) {
  return (
    <Pill tone={map[value] ?? "neutre"} className={className}>
      {value}
    </Pill>
  );
}

export const usd = (n: number) => "$" + n.toLocaleString("fr-FR", { maximumFractionDigits: 0 });

export const dateFr = (iso: string) => {
  if (!iso || iso === "—") return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "2-digit" });
};
