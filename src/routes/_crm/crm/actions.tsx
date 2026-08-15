import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, Check, LoaderCircle, MessageCircle, Phone, RotateCcw, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, Page } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser, getInternalCrmDashboard, updateInternalCrmFollowUp, type InternalCrmDashboardAction } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/actions")({ head: () => ({ meta: [{ title: "Actions du jour - Agence Rose CRM" }] }), component: ActionsPage });

const typeLabel: Record<string, string> = { CALL: "Appel", WHATSAPP: "WhatsApp", MEETING: "Reunion", VISIT: "Visite", OWNER_CONFIRMATION: "Confirmation proprietaire", PAYMENT_FOLLOW_UP: "Suivi paiement", GENERAL_REMINDER: "Rappel", PROPERTY_REVIEW: "Validation annonce" };

function scoreStyle(score: number) {
  return score >= 80 ? "border-destructive/30 bg-destructive/10 text-destructive" : score >= 60 ? "border-warning/30 bg-warning/10 text-warning" : "border-border bg-muted text-muted-foreground";
}

function ActionsPage() {
  const [scope, setScope] = useState<"mine" | "team">("mine");
  const [filter, setFilter] = useState<"today" | "overdue" | "all">("today");
  const [search, setSearch] = useState("");
  const cache = useQueryClient();
  const user = useQuery({ queryKey: ["current-user"], queryFn: getCurrentUser, staleTime: 60_000 });
  const dashboard = useQuery({ queryKey: ["internal-crm", "dashboard", scope], queryFn: () => getInternalCrmDashboard(scope), refetchInterval: 30_000 });
  const canViewTeam = user.data?.internalRole === "ADMIN" || user.data?.internalRole === "SUPER_ADMIN";
  const actions = useMemo(() => {
    const term = search.trim().toLowerCase();
    const end = new Date(); end.setHours(23, 59, 59, 999);
    return (dashboard.data?.actions ?? []).filter((action) => {
      const dateMatch = filter === "all" || (filter === "overdue" ? action.overdue : new Date(action.dueAt) <= end);
      const textMatch = !term || [action.title, action.client?.fullName, action.property?.title, action.property?.reference, typeLabel[action.type]].some((value) => value?.toLowerCase().includes(term));
      return dateMatch && textMatch;
    });
  }, [dashboard.data?.actions, filter, search]);
  const update = useMutation({
    mutationFn: ({ action, mode }: { action: InternalCrmDashboardAction; mode: "complete" | "postpone" }) => updateInternalCrmFollowUp(action.id, mode === "complete" ? { status: "COMPLETED" } : { status: "POSTPONED", dueAt: new Date(Date.now() + 86_400_000).toISOString() }),
    onSuccess: async (_, variables) => { await cache.invalidateQueries({ queryKey: ["internal-crm", "dashboard"] }); toast.success(variables.mode === "complete" ? "Action terminee" : "Action reportee a demain"); },
    onError: (error: Error) => toast.error(error.message || "Action impossible"),
  });
  return <Page><div className="flex flex-wrap items-center justify-between gap-2"><div><h1 className="text-base font-semibold">Actions du jour</h1><p className="text-xs text-muted-foreground">{dashboard.data?.kpis.dueToday ?? 0} aujourd'hui - {dashboard.data?.kpis.overdue ?? 0} en retard</p></div>{canViewTeam && <div className="flex rounded-md border p-0.5"><Button size="sm" variant={scope === "mine" ? "default" : "ghost"} onClick={() => setScope("mine")}>Mes actions</Button><Button size="sm" variant={scope === "team" ? "default" : "ghost"} onClick={() => setScope("team")}>Toute l'equipe</Button></div>}</div><Card><div className="flex flex-wrap gap-2 border-b px-4 py-3"><div className="relative min-w-56 flex-1 sm:max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Client, bien ou action..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>{([['today', "Aujourd'hui"], ['overdue', 'En retard'], ['all', 'Toutes']] as const).map(([value, label]) => <Button key={value} size="sm" variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)}>{label}</Button>)}</div>{dashboard.isLoading ? <div className="grid min-h-56 place-items-center"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div> : actions.length ? <div className="divide-y">{actions.map((action) => <div key={`${action.source}-${action.id}`} className="grid gap-3 px-4 py-3 lg:grid-cols-[56px_minmax(0,1fr)_150px_auto] lg:items-center"><div className={`num grid h-11 place-items-center rounded-md border text-sm font-bold ${scoreStyle(action.score)}`}>{action.score}</div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{action.client?.fullName ?? action.property?.title}</span><span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold">{typeLabel[action.type] ?? action.type}</span>{action.overdue && <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold text-destructive">En retard</span>}</div><p className="mt-1 truncate text-xs text-muted-foreground">{action.title}{action.property?.reference ? ` - ${action.property.reference}` : ""}</p></div><div className="text-xs"><div className="font-medium">{dateFr(action.dueAt)}</div><div className="text-muted-foreground">{new Date(action.dueAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</div></div><div className="flex flex-wrap justify-end gap-2">{action.client?.phone && <Button size="icon" variant="outline" title="Appeler" asChild><a href={`tel:${action.client.phone}`}><Phone className="size-4" /></a></Button>}{action.client?.whatsapp && <Button size="icon" variant="outline" title="WhatsApp" asChild><a href={`https://wa.me/${action.client.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle className="size-4" /></a></Button>}{action.source === "MODERATION" ? <Button size="sm" asChild><Link to="/crm/validation-annonces"><ShieldCheck className="size-4" /> Examiner</Link></Button> : <><Button size="icon" variant="outline" title="Reporter a demain" disabled={update.isPending} onClick={() => update.mutate({ action, mode: "postpone" })}><RotateCcw className="size-4" /></Button><Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ action, mode: "complete" })}><Check className="size-4" /> Terminer</Button></>}</div></div>)}</div> : <div className="grid min-h-52 place-items-center text-sm text-muted-foreground"><div className="text-center"><CalendarClock className="mx-auto mb-2 size-7" /><p>Aucune action dans cette vue.</p></div></div>}</Card></Page>;
}
