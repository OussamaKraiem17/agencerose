import { useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { pageMeta } from "@/features/crm/nav";
import { WorkspaceActions } from "@/components/layout/workspace-actions";
import { MobileWorkspaceNav } from "@/components/layout/mobile-workspace-nav";
import { AppSidebar } from "@/components/crm/AppSidebar";

export function Topbar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const meta = pageMeta[pathname] ?? { titre: "Agence Rose CRM", sousTitre: "Kinshasa, RDC" };

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur sm:px-5">
      <MobileWorkspaceNav title="Menu CRM">
        <AppSidebar mobile />
      </MobileWorkspaceNav>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[17px] font-bold leading-tight">{meta.titre}</h1>
        <p className="truncate text-xs text-muted-foreground">{meta.sousTitre}</p>
      </div>

      <div className="relative order-last w-full lg:order-none lg:ml-auto lg:max-w-xs">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label="Recherche globale"
          placeholder="Recherche globale : client, bien, deal…"
          className="h-9 w-full rounded-md border border-input bg-card pl-8 pr-3 text-[13px] outline-none placeholder:text-muted-foreground/70 focus:border-ring focus:ring-2 focus:ring-ring/20"
        />
      </div>

      <WorkspaceActions />
    </header>
  );
}
