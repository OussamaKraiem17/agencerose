import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Building2, Users, ListChecks } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { AgencyContext } from "@/lib/api";
import logoRed from "@/assets/brand/logo-red.png";
import logoWhite from "@/assets/brand/logo-white.png";

type Item = {
  title: string;
  url: string;
  icon: typeof Users;
  badge?: string;
  badgeTone?: "default" | "danger";
};

const groupes: { label: string; items: Item[] }[] = [
  { label: "Aperçu", items: [{ title: "Tableau de bord", url: "/agence", icon: LayoutDashboard }] },
  {
    label: "Mon agence",
    items: [
      { title: "Profil public", url: "/agence/profil", icon: Building2 },
      { title: "Équipe", url: "/agence/equipe", icon: Users },
    ],
  },
  {
    label: "Annonces",
    items: [{ title: "Mes annonces", url: "/agence/annonces", icon: ListChecks }],
  },
];

export function AppSidebar({
  agency: agencyContext,
  subscription,
  quotas,
}: {
  agency?: AgencyContext["agency"];
  subscription?: AgencyContext["subscription"];
  quotas?: AgencyContext["quotas"];
}) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="gap-3 border-b p-3">
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex shrink-0 items-center" aria-label="AgenceRose — accueil">
            <img
              src={logoRed}
              alt="Logo Agence Rose"
              className="h-8 w-[100px] object-contain object-left dark:hidden"
            />
            <img
              src={logoWhite}
              alt=""
              aria-hidden="true"
              className="hidden h-8 w-[100px] object-contain object-left dark:block"
            />
          </Link>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">Espace Professionnel</p>
            </div>
          )}
        </div>
        {!collapsed && (
          <div className="rounded-lg border bg-muted/50 px-2.5 py-2">
            <p className="truncate text-sm font-semibold">{agencyContext?.name}</p>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success" />
              <span className="text-xs text-muted-foreground">
                Plan {subscription?.plan ?? "non configuré"} —{" "}
                {(subscription?.status ?? "inactif").toLowerCase()}
              </span>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        {groupes.map((groupe) => (
          <SidebarGroup key={groupe.label}>
            <SidebarGroupLabel className="text-[0.65rem] font-semibold uppercase tracking-[0.12em]">
              {groupe.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {groupe.items.map((item) => {
                  const active = pathname === item.url;
                  const badge =
                    item.url === "/agence/annonces"
                      ? (quotas?.listings.used ?? item.badge)
                      : item.badge;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                        <Link
                          to={item.url}
                          className="transition-smooth"
                          onClick={() => {
                            if (isMobile) setOpenMobile(false);
                          }}
                        >
                          <item.icon className="size-4" />
                          {!collapsed && (
                            <>
                              <span className="truncate">{item.title}</span>
                              {badge !== undefined && badge !== "" && (
                                <span
                                  className={`ml-auto rounded-md px-1.5 py-0.5 text-[0.68rem] font-semibold tabular-nums ${
                                    item.badgeTone === "danger"
                                      ? "bg-destructive text-destructive-foreground"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {badge}
                                </span>
                              )}
                            </>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
