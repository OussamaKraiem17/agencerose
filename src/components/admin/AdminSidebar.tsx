import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ClipboardCheck,
  History,
  Handshake,
  Building2,
  Users,
  UserCircle,
  ContactRound,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  ScrollText,
  Settings,
  Newspaper,
  BadgeCheck,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard, getCurrentUser } from "@/lib/api";
import logoRed from "@/assets/brand/logo-red.png";
import logoWhite from "@/assets/brand/logo-white.png";
import { cn } from "@/lib/utils";

type Item = {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

const groupes: { titre: string; items: Item[] }[] = [
  {
    titre: "Aperçu",
    items: [{ to: "/admin", label: "Tableau de bord", icon: LayoutDashboard }],
  },
  {
    titre: "Modération",
    items: [
      {
        to: "/admin/annonces",
        label: "Annonces à valider",
        icon: ClipboardCheck,
        badge: 0,
      },
      { to: "/admin/historique", label: "Historique de modération", icon: History },
    ],
  },
  {
    titre: "Agences",
    items: [
      { to: "/admin/partenariats", label: "Demandes de partenariat", icon: Handshake },
      { to: "/admin/agences", label: "Agences actives", icon: Building2 },
    ],
  },
  {
    titre: "Utilisateurs",
    items: [
      { to: "/admin/equipe", label: "Équipe interne", icon: Users },
      { to: "/admin/utilisateurs", label: "Utilisateurs de la plateforme", icon: UserCircle },
      { to: "/admin/promoteurs", label: "Demandes Promoteur", icon: BadgeCheck },
      { to: "/admin/messages", label: "Messagerie", icon: MessageSquare },
      { to: "/admin/clients-crm", label: "Clients CRM", icon: ContactRound },
      { to: "/admin/visites", label: "Demandes de visite", icon: CalendarCheck },
      { to: "/admin/estimations", label: "Demandes d'estimation", icon: ClipboardList },
      { to: "/admin/follow-ups", label: "Relances CRM", icon: CalendarClock },
    ],
  },
  {
    titre: "Contenu",
    items: [{ to: "/admin/articles", label: "Articles du site", icon: Newspaper }],
  },
  {
    titre: "Système",
    items: [
      { to: "/admin/audit", label: "Journal d'audit", icon: ScrollText },
      { to: "/admin/parametrage", label: "Paramétrage", icon: Settings },
    ],
  },
];

export function AdminSidebar({ mobile = false }: { mobile?: boolean }) {
  const dashboard = useQuery({
    queryKey: ["admin", "sidebar-dashboard"],
    queryFn: () => getAdminDashboard(30),
    staleTime: 30_000,
  });
  const currentUser = useQuery({
    queryKey: ["auth", "current-user"],
    queryFn: getCurrentUser,
    staleTime: 30_000,
  });
  const pending = dashboard.data?.properties.pending ?? 0;
  return (
    <aside
      className={cn(
        "flex-col border-r border-sidebar-border bg-sidebar",
        mobile ? "flex h-full w-full" : "sticky top-0 hidden h-dvh w-64 shrink-0 lg:flex",
      )}
    >
      <div className={cn("flex items-center gap-2.5 px-4 py-4", mobile && "pr-12")}>
        <Link to="/" className="flex items-center" aria-label="AgenceRose — accueil">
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
        <span className="leading-tight">
          <span className="block text-[11px] font-medium text-muted-foreground">
            Administration
          </span>
        </span>
      </div>

      <div className="mx-3 mb-3 flex items-center gap-2 rounded-xl border border-primary/20 bg-accent px-3 py-2">
        <span className="text-[11px] font-medium leading-tight text-accent-foreground">
          {pending} annonce{pending === 1 ? "" : "s"} en attente
        </span>
      </div>

      <nav
        aria-label="Navigation administration"
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-6"
      >
        {groupes.map((g) => (
          <div key={g.titre} className="mb-3">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {g.titre}
            </p>
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.to === "/admin" }}
                    className="group flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-sidebar-foreground transition-colors duration-200 hover:bg-sidebar-accent data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
                  >
                    <item.icon className="size-4 shrink-0 opacity-70 group-data-[status=active]:opacity-100" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {(item.to === "/admin/annonces" ? pending : item.badge) ? (
                      <span className="rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-primary-foreground">
                        {item.to === "/admin/annonces" ? pending : item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-3 text-[11px] text-muted-foreground">
        Connecté :{" "}
        <span className="font-medium text-foreground">
          {[currentUser.data?.firstName, currentUser.data?.lastName].filter(Boolean).join(" ") ||
            currentUser.data?.email ||
            "Administrateur"}
        </span>{" "}
        · {currentUser.data?.internalRole ?? "ADMIN"}
      </div>
    </aside>
  );
}
