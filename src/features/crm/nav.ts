import {
  Archive,
  ArchiveX,
  Building2,
  CirclePlus,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CheckCircle2,
  Diamond,
  Flame,
  Landmark,
  MessageSquare,
  NotebookPen,
  Sparkles,
  Tags,
  Trello,
  Users,
  ShieldCheck,
  Settings,
} from "lucide-react";
const path = (value: string) => (value === "/" ? "/crm" : `/crm${value}`);
export type NavItem = {
  label: string;
  to: string;
  icon: typeof Users;
};
export const navGroups: { titre: string; items: NavItem[] }[] = [
  {
    titre: "Vue d'ensemble",
    items: [
      { label: "Tableau de bord", to: path("/"), icon: Diamond },
      { label: "Actions du jour", to: path("/actions"), icon: CheckCircle2 },
      {
        label: "Visites à confirmer",
        to: path("/visites"),
        icon: CalendarCheck,
      },
      {
        label: "Validation des annonces",
        to: path("/validation-annonces"),
        icon: ShieldCheck,
      },
    ],
  },
  {
    titre: "Clients & prospects",
    items: [
      { label: "Ma messagerie", to: path("/messages"), icon: MessageSquare },
      { label: "Tous les clients", to: path("/clients"), icon: Users },
      { label: "Clients corporate", to: path("/corporate"), icon: Building2 },
      { label: "Hot leads", to: path("/hot-leads"), icon: Flame },
      { label: "Follow-ups", to: path("/follow-ups"), icon: CalendarClock },
      { label: "Demandes d'estimation", to: path("/estimations"), icon: ClipboardList },
      { label: "Notes & appels", to: path("/notes"), icon: NotebookPen },
      { label: "Clients archivés", to: path("/clients-archives"), icon: Archive },
    ],
  },
  {
    titre: "Biens",
    items: [
      { label: "Tous les biens", to: path("/biens"), icon: Landmark },
      { label: "Publier un bien", to: path("/publier-bien"), icon: CirclePlus },
      { label: "Biens archivés", to: path("/biens-archives"), icon: ArchiveX },
    ],
  },
  {
    titre: "Ventes",
    items: [
      { label: "Moteur de matching", to: path("/matching"), icon: Sparkles },
      { label: "Propriétaires", to: path("/proprietaires"), icon: Tags },
      { label: "Pipeline", to: path("/pipeline"), icon: Trello },
    ],
  },
  { titre: "Compte", items: [{ label: "Paramètres", to: path("/parametres"), icon: Settings }] },
];
export const pageMeta: Record<string, { titre: string; sousTitre: string }> = Object.fromEntries(
  navGroups.flatMap((group) =>
    group.items.map((item) => [
      item.to,
      { titre: item.label, sousTitre: "Agence Rose CRM · Kinshasa" },
    ]),
  ),
);
