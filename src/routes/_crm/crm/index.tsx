import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CheckCircle2, Flame, Home, LoaderCircle, Phone, ShieldCheck, Users } from "lucide-react";
import { Btn, Card, Kpi, Page } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { getCurrentUser, getInternalCrmDashboard } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/")({
  head: () => ({ meta: [{ title: "Tableau de bord - Agence Rose CRM" }] }),
  component: Dashboard,
});

function priorityTone(score: number) {
  return score >= 80 ? "bg-destructive/15 text-destructive" : score >= 60 ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground";
}

function Dashboard() {
  const [scope, setScope] = useState<"mine" | "team">("mine");
  const user = useQuery({ queryKey: ["current-user"], queryFn: getCurrentUser, staleTime: 60_000 });
  const dashboard = useQuery({ queryKey: ["internal-crm", "dashboard", scope], queryFn: () => getInternalCrmDashboard(scope), refetchInterval: 30_000 });
  const data = dashboard.data;
  const canViewTeam = user.data?.internalRole === "ADMIN" || user.data?.internalRole === "SUPER_ADMIN";
  const maxStage = Math.max(...(data?.pipeline.map((item) => item.count) ?? [1]), 1);
  return <Page>
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h1 className="text-base font-semibold">Tableau de bord CRM</h1><p className="text-xs text-muted-foreground">Activite commerciale et priorites en temps reel</p></div>{canViewTeam && <div className="flex rounded-md border p-0.5"><Button size="sm" variant={scope === "mine" ? "default" : "ghost"} onClick={() => setScope("mine")}>Ma vue</Button><Button size="sm" variant={scope === "team" ? "default" : "ghost"} onClick={() => setScope("team")}>Toute l'equipe</Button></div>}</div>
    {dashboard.isLoading ? <div className="grid min-h-64 place-items-center"><LoaderCircle className="size-6 animate-spin text-muted-foreground" /></div> : dashboard.isError || !data ? <Card><div className="px-4 py-12 text-center text-sm text-destructive">Impossible de charger le tableau de bord.</div></Card> : <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"><Kpi label="Clients actifs" value={String(data.kpis.activeClients)} detail={`${data.kpis.hotLeads} leads chauds`} icon={<Users className="size-4" />} /><Kpi label="Actions aujourd'hui" value={String(data.kpis.dueToday)} detail={`${data.kpis.overdue} en retard`} tone={data.kpis.overdue ? "rouge" : "vert"} icon={<CheckCircle2 className="size-4" />} /><Kpi label="Visites aujourd'hui" value={String(data.kpis.visitsToday)} detail={`${data.kpis.notesToday} interactions saisies`} tone="or" /><Kpi label="Annonces a valider" value={String(data.kpis.moderationPending)} detail={`${data.alerts.unassignedModeration} sans validateur`} tone={data.kpis.moderationPending ? "rouge" : "vert"} icon={<ShieldCheck className="size-4" />} /><Kpi label="Biens publies" value={String(data.kpis.publishedProperties)} icon={<Home className="size-4" />} /></div>
      <div className="grid gap-4 xl:grid-cols-3"><Card className="xl:col-span-2" titre="Pipeline clients" sousTitre={`${data.kpis.activeClients} clients et prospects actifs`} action={<Link to="/crm/pipeline"><Btn variant="ghost">Ouvrir <ArrowRight className="size-3.5" /></Btn></Link>}><div className="divide-y">{data.pipeline.length ? data.pipeline.map((item) => <div key={item.stage} className="flex items-center gap-3 px-4 py-2.5"><div className="w-40 truncate text-xs font-medium">{item.stage}</div><div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, item.count / maxStage * 100)}%` }} /></div><div className="num w-8 text-right text-xs font-semibold">{item.count}</div></div>) : <div className="px-4 py-10 text-center text-sm text-muted-foreground">Aucun client dans le pipeline.</div>}</div></Card><Card titre="Alertes" sousTitre="Points necessitant une intervention"><div className="divide-y"><div className="flex items-center gap-3 px-4 py-3"><AlertTriangle className="size-4 text-warning" /><div className="flex-1 text-sm">Clients sans follow-up</div><strong className="num">{data.alerts.clientsWithoutFollowUp}</strong></div><div className="flex items-center gap-3 px-4 py-3"><ShieldCheck className="size-4 text-primary" /><div className="flex-1 text-sm">Validations non affectees</div><strong className="num">{data.alerts.unassignedModeration}</strong></div><div className="flex items-center gap-3 px-4 py-3"><Flame className="size-4 text-destructive" /><div className="flex-1 text-sm">Leads chauds</div><strong className="num">{data.kpis.hotLeads}</strong></div></div></Card></div>
      <div className="grid gap-4 xl:grid-cols-3"><Card className="xl:col-span-2" titre="Actions prioritaires" sousTitre="Classement calcule sur 100" action={<Link to="/crm/actions"><Btn variant="ghost">Toutes les actions <ArrowRight className="size-3.5" /></Btn></Link>}><div className="divide-y">{data.actions.slice(0, 8).map((action) => <div key={`${action.source}-${action.id}`} className="flex items-center gap-3 px-4 py-2.5"><span className={`num grid size-9 shrink-0 place-items-center rounded-md text-xs font-bold ${priorityTone(action.score)}`}>{action.score}</span><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{action.client?.fullName ?? action.property?.title ?? action.title}</div><div className="truncate text-xs text-muted-foreground">{action.title}</div></div><div className="text-right text-[11px] text-muted-foreground"><div>{dateFr(action.dueAt)}</div>{action.overdue && <span className="font-semibold text-destructive">En retard</span>}</div></div>)}</div></Card><Card titre="Activite du jour" sousTitre={`${data.kpis.notesToday} interactions enregistrees`}><div className="divide-y">{data.recentActivity.length ? data.recentActivity.map((note) => <div key={note.id} className="px-4 py-2.5"><div className="flex items-center gap-2"><Phone className="size-3.5 text-muted-foreground" /><span className="truncate text-xs font-semibold">{note.client.fullName}</span><span className="ml-auto text-[10px] text-muted-foreground">{new Date(note.occurredAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span></div><p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{note.summary}</p></div>) : <div className="px-4 py-10 text-center text-sm text-muted-foreground">Aucune interaction aujourd'hui.</div>}</div></Card></div>
    </>}
  </Page>;
}
