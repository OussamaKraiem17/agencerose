import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Building2,
  Users,
  ListChecks,
  Inbox,
  MessageSquare,
  ContactRound,
  Handshake,
  BarChart3,
  CreditCard,
  FileUp,
  Rocket,
} from "lucide-react";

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
import { getMyConversations } from "@/lib/api";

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
    items: [
      { title: "Mes annonces", url: "/agence/annonces", icon: ListChecks },
      { title: "Import / Export", url: "/agence/import-export", icon: FileUp },
      { title: "Visibilité", url: "/agence/visibilite", icon: Rocket },
    ],
  },
  {
    label: "Commercial",
    items: [
      { title: "Contacts", url: "/agence/contacts", icon: ContactRound },
      { title: "Leads", url: "/agence/leads", icon: Inbox },
      { title: "Deals", url: "/agence/deals", icon: Handshake },
      { title: "Messages", url: "/agence/messages", icon: MessageSquare },
    ],
  },
  {
    label: "Pilotage",
    items: [
      { title: "Statistiques", url: "/agence/statistiques", icon: BarChart3 },
      { title: "Abonnement", url: "/agence/abonnement", icon: CreditCard },
    ],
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
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const messages = useQuery({
    queryKey: ["agency", "messages"],
    queryFn: getMyConversations,
    staleTime: 15_000,
  });
  const unreadMessages =
    messages.data?.reduce((total, thread) => total + thread.unreadCount, 0) ?? 0;

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="gap-3 border-b p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-sm font-extrabold text-primary-foreground">
            AR
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold leading-tight">Agence Rose</p>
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
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                        <Link to={item.url} className="transition-smooth">
                          <item.icon className="size-4" />
                          {!collapsed && (
                            <>
                              <span className="truncate">{item.title}</span>
                              {(item.url === "/agence/annonces"
                                ? String(quotas?.listings.used ?? item.badge ?? "")
                                : item.url === "/agence/messages"
                                  ? String(unreadMessages || "")
                                  : item.badge) && (
                                <span
                                  className={`ml-auto rounded-md px-1.5 py-0.5 text-[0.68rem] font-semibold tabular-nums ${
                                    item.badgeTone === "danger"
                                      ? "bg-destructive text-destructive-foreground"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {item.url === "/agence/annonces"
                                    ? (quotas?.listings.used ?? item.badge)
                                    : item.url === "/agence/messages"
                                      ? unreadMessages
                                      : item.badge}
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
