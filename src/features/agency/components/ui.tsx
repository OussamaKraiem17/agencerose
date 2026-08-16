import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info" | "gold" | "primary";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-muted text-muted-foreground border-transparent",
    success: "bg-success/12 text-success border-success/25",
    warning: "bg-warning/15 text-warning-foreground border-warning/35 dark:text-warning",
    danger: "bg-destructive/10 text-destructive border-destructive/25",
    info: "bg-chart-4/12 text-chart-4 border-chart-4/25",
    gold: "bg-gold/18 text-gold-foreground border-gold/40 dark:text-gold",
    primary: "bg-primary/10 text-primary border-primary/25",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statutAnnonceTone: Record<string, "neutral" | "warning" | "success" | "danger" | "info"> = {
  Brouillon: "neutral",
  "En attente de validation": "warning",
  Publié: "success",
  Suspendu: "danger",
  Archivé: "neutral",
};

export function StatutAnnonceBadge({ statut }: { statut: string }) {
  return <Pill tone={statutAnnonceTone[statut] ?? "neutral"}>{statut}</Pill>;
}

export function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 80 ? "success" : score >= 50 ? "warning" : "danger";
  return <Pill tone={tone}>{score} %</Pill>;
}

const statutLeadTone: Record<string, "info" | "neutral" | "warning" | "success" | "danger"> = {
  Nouveau: "info",
  Contacté: "neutral",
  Relance: "warning",
  Converti: "success",
  Perdu: "danger",
};

export function StatutLeadBadge({ statut }: { statut: string }) {
  return <Pill tone={statutLeadTone[statut] ?? "neutral"}>{statut}</Pill>;
}

export function QuotaBar({
  libelle,
  utilise,
  total,
}: {
  libelle: string;
  utilise: number;
  total: number;
}) {
  const pct = Math.min(100, Math.round((utilise / total) * 100));
  const tone = pct >= 90 ? "bg-destructive" : pct >= 70 ? "bg-warning" : "bg-success";
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">{libelle}</span>
        <span className="font-semibold tabular-nums">
          {utilise} <span className="text-muted-foreground">/ {total}</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-smooth", tone)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function SectionCard({
  titre,
  description,
  action,
  children,
  className,
}: {
  titre: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border bg-card shadow-card", className)}>
      <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-bold">{titre}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="ml-auto flex items-center gap-2">{action}</div>}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
