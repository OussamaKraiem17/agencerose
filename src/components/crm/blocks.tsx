import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export function Card({
  children,
  className,
  titre,
  sousTitre,
  action,
}: {
  children: ReactNode;
  className?: string | undefined;
  titre?: string | undefined;
  sousTitre?: string | undefined;
  action?: ReactNode | undefined;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-card shadow-soft transition-shadow hover:shadow-card",
        className,
      )}
    >
      {(titre || action) && (
        <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
          <div className="min-w-0">
            {titre && <h2 className="truncate text-[13px] font-semibold">{titre}</h2>}
            {sousTitre && (
              <p className="truncate text-[11px] text-muted-foreground">{sousTitre}</p>
            )}
          </div>
          {action && <div className="ml-auto flex items-center gap-2">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({
  label,
  value,
  detail,
  tone = "neutre",
  icon,
}: {
  label: string;
  value: string;
  detail?: string | undefined;
  tone?: "neutre" | "rouge" | "vert" | "or" | undefined;
  icon?: ReactNode | undefined;
}) {
  const bar =
    tone === "rouge"
      ? "bg-primary"
      : tone === "vert"
        ? "bg-success"
        : tone === "or"
          ? "bg-gold"
          : "bg-chart-4";
  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-card px-4 py-3 shadow-soft transition-all hover:-translate-y-px hover:shadow-card">
      <span className={cn("absolute inset-y-0 left-0 w-[3px]", bar)} />
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
        {icon && <div className="text-muted-foreground/70">{icon}</div>}
      </div>
      <div className="num mt-1 font-display text-[22px] font-bold leading-tight">{value}</div>
      {detail && <div className="mt-0.5 text-[11px] text-muted-foreground">{detail}</div>}
    </div>
  );
}

export function Toolbar({
  placeholder = "Filtrer…",
  children,
}: {
  placeholder?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5">
      <div className="relative w-full max-w-[280px]">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          className="h-8 w-full rounded-md border border-input bg-background pl-8 pr-2 text-[12px] outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
          placeholder={placeholder}
        />
      </div>
      {children}
    </div>
  );
}

export function Chip({ children, actif }: { children: ReactNode; actif?: boolean }) {
  return (
    <button
      className={cn(
        "rounded-md border px-2 py-1 text-[11px] font-medium",
        actif
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-border bg-background text-muted-foreground hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function Btn({
  children,
  variant = "ghost",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium",
        variant === "primary" &&
          "bg-primary text-primary-foreground shadow-soft hover:brightness-110",
        variant === "outline" && "border border-border bg-card hover:bg-muted",
        variant === "ghost" && "text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[12.5px]">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string | undefined }) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-border bg-muted/50 px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className, ...props }: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("border-b border-border/70 px-3 py-2 align-middle", className)} {...props}>
      {children}
    </td>
  );
}

export function Tr({ children, className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn("transition-colors hover:bg-accent/40", className)} {...props}>{children}</tr>
  );
}

export function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-[10.5px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="truncate text-[12.5px] font-medium">{value || "—"}</div>
    </div>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="space-y-4 px-5 py-4">{children}</div>;
}
