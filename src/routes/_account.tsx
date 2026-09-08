import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Header } from "@/components/layout/header";
import { useApp } from "@/context/app-context";

export const Route = createFileRoute("/_account")({
  component: AccountLayout,
});

function AccountLayout() {
  const { user, isAuthLoading, openAuth } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthLoading && !user) {
      openAuth("login");
      navigate({ to: "/" });
    }
  }, [isAuthLoading, user, openAuth, navigate]);

  if (isAuthLoading || !user) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-muted-foreground">
        Chargement de votre espace…
      </div>
    );
  }

  return (
    <>
      <Header solid />
      <div className="pt-20">
        <Outlet />
      </div>
    </>
  );
}
