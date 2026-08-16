import { useRouterState } from "@tanstack/react-router";
import { Check, Search } from "lucide-react";
import { pageMeta } from "@/features/crm/nav";
import { WorkspaceActions } from "@/components/layout/workspace-actions";

export function Topbar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const meta = pageMeta[pathname] ?? { titre: "Agence Rose CRM", sousTitre: "Kinshasa, RDC" };

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-border bg-background/85 px-5 py-3 backdrop-blur">
      <div className="min-w-0">
        <h1 className="truncate text-[17px] font-bold leading-tight">{meta.titre}</h1>
        <p className="truncate text-xs text-muted-foreground">{meta.sousTitre}</p>
      </div>

      <div className="relative ml-auto w-full max-w-xs">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Recherche globale : client, bien, deal…"
          className="h-9 w-full rounded-md border border-input bg-card pl-8 pr-3 text-[13px] outline-none placeholder:text-muted-foreground/70 focus:border-ring focus:ring-2 focus:ring-ring/20"
        />
      </div>

      <WorkspaceActions />

      <div className="flex items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2 py-1.5 text-[11px] font-medium text-success">
        <Check className="size-3.5" />
        Enregistré · 11:24
      </div>
    </header>
  );
}
