import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { AppSidebar } from "@/components/crm/AppSidebar";
import { Topbar } from "@/components/crm/Topbar";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { getAccessToken, getCurrentUser } from "@/lib/api";

export const Route = createFileRoute("/_crm")({ component: CrmLayout });

export function CrmLayout() {
  const navigate = useNavigate();
  const { isAuthLoading, openAuth } = useApp();
  const hasToken = Boolean(getAccessToken());
  const user = useQuery({
    queryKey: ["auth", "crm-access"],
    queryFn: getCurrentUser,
    enabled: !isAuthLoading && hasToken,
    retry: false,
    staleTime: 30_000,
  });
  const isAdmin = user.data?.internalRole === "ADMIN" || user.data?.internalRole === "SUPER_ADMIN";
  const hasCrmAccess = Boolean(user.data?.status === "ACTIVE" && user.data.isInternal && !isAdmin);

  useEffect(() => {
    if (isAuthLoading || (hasToken && user.isLoading)) return;
    if (!hasToken || user.error) {
      void navigate({ to: "/", replace: true }).then(() => openAuth("login"));
      return;
    }
    if (isAdmin) {
      void navigate({ to: "/admin", replace: true });
      return;
    }
    if (user.data && !hasCrmAccess) void navigate({ to: "/", replace: true });
  }, [
    hasCrmAccess,
    hasToken,
    isAdmin,
    isAuthLoading,
    navigate,
    openAuth,
    user.data,
    user.error,
    user.isLoading,
  ]);

  if (isAuthLoading || user.isLoading) {
    return (
      <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">
        Vérification de l'accès CRM…
      </div>
    );
  }
  if (!hasCrmAccess) {
    return (
      <div className="grid min-h-screen place-items-center text-center">
        <div>
          <p className="text-sm text-muted-foreground">
            Accès réservé aux membres actifs de l'équipe interne.
          </p>
          <Button className="mt-4" onClick={() => navigate({ to: "/", replace: true })}>
            Retour à l'accueil
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
