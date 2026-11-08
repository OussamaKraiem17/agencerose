import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/features/agency/components/AppSidebar";
import { Topbar } from "@/features/agency/components/Topbar";
import { getAccessToken, getAgencyContext } from "@/lib/api";
import { useApp } from "@/context/app-context";

export const Route = createFileRoute("/_agency")({
  component: AgencyLayout,
});

export function AgencyLayout() {
  const { isAuthLoading } = useApp();
  const context = useQuery({
    queryKey: ["agency", "context"],
    queryFn: getAgencyContext,
    enabled: !isAuthLoading && Boolean(getAccessToken()),
  });

  if (isAuthLoading || context.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
        Chargement de votre espace agence…
      </div>
    );
  }

  if (context.error || !context.data) {
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center text-sm text-muted-foreground">
        Impossible de charger votre agence. Vérifiez que le backend est démarré et que votre compte
        est rattaché à une agence.
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar
          agency={context.data.agency}
          subscription={context.data.subscription}
          quotas={context.data.quotas}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar member={context.data.member} quotas={context.data.quotas} />
          <main className="flex-1 p-4">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
