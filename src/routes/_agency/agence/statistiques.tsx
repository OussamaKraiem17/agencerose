import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SectionCard } from "@/features/agency/components/ui";

export const Route = createFileRoute("/_agency/agence/statistiques")({ component: StatsPage });
const activity = [
  { day: "Lun", views: 820, contacts: 12 }, { day: "Mar", views: 940, contacts: 15 },
  { day: "Mer", views: 1120, contacts: 19 }, { day: "Jeu", views: 980, contacts: 14 },
  { day: "Ven", views: 1340, contacts: 23 }, { day: "Sam", views: 1510, contacts: 27 },
  { day: "Dim", views: 1280, contacts: 21 },
];
const agents = [{ name: "Sarah", conversion: 18 }, { name: "Patrick", conversion: 14 }, { name: "Grâce", conversion: 17 }, { name: "Didier", conversion: 9 }];
function StatsPage() {
  return <div className="grid gap-4 lg:grid-cols-2">
    <SectionCard titre="Audience des annonces" description="Vues et contacts sur les 7 derniers jours"><div className="h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis /><Tooltip /><Area type="monotone" dataKey="views" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.15} /></AreaChart></ResponsiveContainer></div></SectionCard>
    <SectionCard titre="Conversion par agent" description="Part des contacts transformés en visite"><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={agents}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="conversion" fill="var(--chart-2)" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></div></SectionCard>
  </div>;
}
