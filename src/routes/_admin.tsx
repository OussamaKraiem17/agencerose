import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { WorkspaceActions } from "@/components/layout/workspace-actions";
import { MobileWorkspaceNav } from "@/components/layout/mobile-workspace-nav";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { getAccessToken, getCurrentUser } from "@/lib/api";

/** Layout for the internal administration console. All admin pages live below /admin. */
export const Route = createFileRoute("/_admin")({
  component: AdminLayout,
});

export function AdminLayout() {
  const navigate = useNavigate();
  const { isAuthLoading, openAuth } = useApp();
  const hasToken = Boolean(getAccessToken());
  const adminQuery = useQuery({
    queryKey: ["auth", "admin-access"],
    queryFn: getCurrentUser,
    enabled: !isAuthLoading && hasToken,
    retry: false,
    staleTime: 30_000,
  });
  const role = adminQuery.data?.internalRole;
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN";

  useEffect(() => {
    if (isAuthLoading || (hasToken && adminQuery.isLoading)) return;

    if (!hasToken || adminQuery.error) {
      void navigate({ to: "/", replace: true }).then(() => openAuth("login"));
      return;
    }

    if (adminQuery.data && !isAdmin) {
      void navigate({ to: "/", replace: true });
    }
  }, [
    adminQuery.data,
    adminQuery.error,
    adminQuery.isLoading,
    hasToken,
    isAdmin,
    isAuthLoading,
    navigate,
    openAuth,
  ]);

  if (isAuthLoading || adminQuery.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
        Vérification des droits administrateur…
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Accès réservé aux administrateurs.</p>
          <Button className="mt-4" onClick={() => navigate({ to: "/", replace: true })}>
            Retour à l'accueil
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur lg:px-6">
          <MobileWorkspaceNav title="Menu administration">
            <AdminSidebar mobile />
          </MobileWorkspaceNav>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">Administration</span>
          <WorkspaceActions />
        </header>
        <main className="min-w-0 flex-1 px-4 py-5 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
