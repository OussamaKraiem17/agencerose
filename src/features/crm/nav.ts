import {
  Archive,
  ArchiveX,
  Building2,
  CalendarCheck,
  CalendarClock,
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
import { biens, clients, corporates, followUps, proprietaires } from "./data";

const path = (value: string) => (value === "/" ? "/crm" : `/crm${value}`);
const clientsChauds = clients.filter((c) => c.priorite === "Chaud").length;
const followUpsOuverts = followUps.filter(
  (f) => f.statut === "À faire" || f.statut === "En retard",
).length;
export type NavItem = {
  label: string;
  to: string;
  icon: typeof Users;
  badge?: number;
  tone?: "rouge" | "or" | "neutre";
};
export const navGroups: { titre: string; items: NavItem[] }[] = [
  {
    titre: "Vue d'ensemble",
    items: [
      { label: "Tableau de bord", to: path("/"), icon: Diamond },
      {
        label: "Actions du jour",
        to: path("/actions"),
        icon: CheckCircle2,
        badge: 7,
        tone: "rouge",
      },
      {
        label: "Visites à confirmer",
        to: path("/visites"),
        icon: CalendarCheck,
        tone: "or",
      },
      {
        label: "Validation des annonces",
        to: path("/validation-annonces"),
        icon: ShieldCheck,
        tone: "or",
      },
    ],
  },
  {
    titre: "Clients & prospects",
    items: [
      { label: "Ma messagerie", to: path("/messages"), icon: MessageSquare },
      { label: "Tous les clients", to: path("/clients"), icon: Users, badge: clients.length },
      {
        label: "Clients corporate",
        to: path("/corporate"),
        icon: Building2,
        badge: corporates.length,
        tone: "or",
      },
      {
        label: "Hot leads",
        to: path("/hot-leads"),
        icon: Flame,
        badge: clientsChauds,
        tone: "rouge",
      },
      {
        label: "Follow-ups",
        to: path("/follow-ups"),
        icon: CalendarClock,
        badge: followUpsOuverts,
      },
      { label: "Notes & appels", to: path("/notes"), icon: NotebookPen },
      { label: "Clients archivés", to: path("/clients-archives"), icon: Archive },
    ],
  },
  {
    titre: "Biens",
    items: [
      { label: "Tous les biens", to: path("/biens"), icon: Landmark, badge: biens.length },
      { label: "Biens archivés", to: path("/biens-archives"), icon: ArchiveX },
    ],
  },
  {
    titre: "Ventes",
    items: [
      { label: "Moteur de matching", to: path("/matching"), icon: Sparkles },
      {
        label: "Propriétaires",
        to: path("/proprietaires"),
        icon: Tags,
        badge: proprietaires.length,
      },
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
