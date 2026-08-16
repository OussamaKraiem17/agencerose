import { useRouterState } from "@tanstack/react-router";
import { AlertTriangle, Bell } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WorkspaceActions } from "@/components/layout/workspace-actions";
import type { AgencyContext } from "@/lib/api";

const titres: Record<string, { titre: string; groupe: string }> = {
  "/agence": { titre: "Tableau de bord", groupe: "Aperçu" },
  "/agence/profil": { titre: "Profil public", groupe: "Mon agence" },
  "/agence/equipe": { titre: "Équipe", groupe: "Mon agence" },
  "/agence/annonces": { titre: "Mes annonces", groupe: "Annonces" },
  "/agence/leads": { titre: "Leads", groupe: "Commercial" },
  "/agence/deals": { titre: "Deals", groupe: "Commercial" },
  "/agence/contacts": { titre: "Contacts", groupe: "Commercial" },
  "/agence/messages": { titre: "Messages", groupe: "Commercial" },
};

export function Topbar({
  member,
  quotas,
}: {
  member?: AgencyContext["member"];
  quotas?: AgencyContext["quotas"];
}) {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const meta = titres[pathname] ?? { titre: "Espace Professionnel", groupe: "Aperçu" };

  return (
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
      <div className="flex items-center gap-3 px-4 py-3">
        <SidebarTrigger className="-ml-1" />
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">
            Espace Professionnel <span className="mx-1">/</span> {meta.groupe}{" "}
            <span className="mx-1">/</span> <span className="text-foreground">{meta.titre}</span>
          </p>
          <h1 className="truncate font-display text-lg font-bold leading-tight">{meta.titre}</h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <WorkspaceActions />
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="size-4" />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
          </Button>
          <div className="flex items-center gap-2 rounded-xl border bg-card px-2 py-1.5 shadow-soft">
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                {(member?.name ?? "Utilisateur")
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="hidden leading-tight sm:block">
              <p className="text-xs font-semibold">{member?.name ?? "Utilisateur"}</p>
              <p className="text-[0.68rem] text-muted-foreground">
                {member?.role ?? "Membre de l'agence"}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t bg-warning/10 px-4 py-1.5 text-xs text-foreground/80">
        <AlertTriangle className="size-3.5 text-warning" />
        Quota d'annonces : {quotas?.listings.used ?? 0} / {quotas?.listings.limit ?? 0} utilisées —
        pensez à archiver les annonces inactives ou à passer au plan Premium.
      </div>
    </header>
  );
}
