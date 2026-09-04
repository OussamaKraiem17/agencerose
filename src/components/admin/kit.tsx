import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  titre,
  code,
  description,
  actions,
}: {
  titre: string;
  code?: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display text-xl font-extrabold">{titre}</h1>
          {code ? (
            <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
              {code}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export type Ton = "neutre" | "rouge" | "orange" | "vert" | "or" | "info";

const tons: Record<Ton, string> = {
  neutre: "bg-secondary text-secondary-foreground border-border",
  rouge: "bg-primary/10 text-primary border-primary/25",
  orange: "bg-warning/15 text-warning-foreground border-warning/40 dark:text-warning",
  vert: "bg-success/12 text-success border-success/30",
  or: "bg-gold/18 text-gold-foreground border-gold/40 dark:text-gold",
  info: "bg-foreground/5 text-foreground border-border",
};

export function Pastille({
  ton = "neutre",
  children,
  className,
}: {
  ton?: Ton;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-semibold leading-4",
        tons[ton],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Panneau({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Tableau({
  children,
  className,
  tableClassName,
}: {
  children: ReactNode;
  className?: string;
  tableClassName?: string;
}) {
  return (
    <Panneau className={cn("overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className={cn("w-full border-collapse text-[13px]", tableClassName)}>
          {children}
        </table>
      </div>
    </Panneau>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "sticky top-0 whitespace-nowrap border-b border-border bg-secondary/70 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn("border-b border-border/70 px-3 py-2 align-middle", className)}
    >
      {children}
    </td>
  );
}

export function StatCard({
  label,
  valeur,
  detail,
  ton = "neutre",
}: {
  label: string;
  valeur: string;
  detail?: string;
  ton?: Ton;
}) {
  return (
    <Panneau className="p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 font-display text-2xl font-extrabold tabular-nums",
          ton === "rouge" && "text-primary",
          ton === "vert" && "text-success",
        )}
      >
        {valeur}
      </p>
      {detail ? <p className="mt-0.5 text-[11px] text-muted-foreground">{detail}</p> : null}
    </Panneau>
  );
}
