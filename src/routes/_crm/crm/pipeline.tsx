import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Flame, LoaderCircle, Search, User } from "lucide-react";
import { toast } from "sonner";
import { Card, Kpi, Page } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Input } from "@/components/ui/input";
import { getInternalCrmClients, updateInternalCrmClient, type InternalCrmClient } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/pipeline")({ head: () => ({ meta: [{ title: "Pipeline - Agence Rose CRM" }] }), component: PipelinePage });

const stages = ["Nouveau", "Contacte", "Besoin d'options", "Options envoyees", "Visite planifiee", "Visite faite", "Negociation", "Accord envoye", "Paiement en attente", "Conclu gagne", "Conclu perdu", "En pause"];

function money(value: number | string | null | undefined, currency: "USD" | "CDF") {
  if (value == null) return "-";
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(value));
}

function normalizeStage(value?: string | null) {
  const normalized = (value ?? "Nouveau").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return stages.find((stage) => stage.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === normalized) ?? "Nouveau";
}

function PipelineCard({ client, onDragStart }: { client: InternalCrmClient; onDragStart: () => void }) {
  return <article draggable onDragStart={onDragStart} className="cursor-grab rounded-md border bg-card p-3 shadow-sm active:cursor-grabbing"><div className="flex items-start gap-2"><div className="grid size-8 shrink-0 place-items-center rounded-md bg-muted"><User className="size-4 text-muted-foreground" /></div><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{client.fullName}</div><div className="truncate text-[11px] text-muted-foreground">{client.phone ?? client.email ?? "Aucun contact"}</div></div>{client.priority && <span className={client.priority.toLowerCase().includes("chaud") ? "rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive" : "rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"}>{client.priority}</span>}</div><div className="mt-3 space-y-1.5 text-[11px]"><div className="flex justify-between gap-2"><span className="text-muted-foreground">Recherche</span><span className="max-w-36 truncate font-medium">{[client.propertyTypeNeeded, client.preferredLocation].filter(Boolean).join(" - ") || "Non renseignee"}</span></div><div className="flex justify-between gap-2"><span className="text-muted-foreground">Budget max.</span><span className="font-medium">{money(client.budgetMax, client.currency)}</span></div>{client.nextFollowUpAt && <div className="flex items-center gap-1.5 border-t pt-1.5 text-muted-foreground"><CalendarClock className="size-3" /> {dateFr(client.nextFollowUpAt)}</div>}</div></article>;
}

function PipelinePage() {
  const [search, setSearch] = useState("");
  const [dragged, setDragged] = useState<InternalCrmClient | null>(null);
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ["internal-crm", "clients"], queryFn: () => getInternalCrmClients({ limit: 100 }) });
  const clients = useMemo(() => { const term = search.trim().toLowerCase(); return (query.data?.items ?? []).filter((client) => !term || [client.fullName, client.phone, client.email, client.preferredLocation, client.propertyTypeNeeded].some((value) => value?.toLowerCase().includes(term))); }, [query.data?.items, search]);
  const move = useMutation({
    mutationFn: async ({ client, stage }: { client: InternalCrmClient; stage: string }) => {
      let notes = client.notes ?? undefined;
      if (stage === "Conclu perdu") { const reason = window.prompt("Motif de la perte du client :"); if (!reason?.trim()) throw new Error("Le motif est obligatoire pour conclure un client perdu"); notes = `${client.notes ? `${client.notes}\n\n` : ""}Motif de perte: ${reason.trim()}`; }
      return updateInternalCrmClient(client.id, { salesStage: stage, notes });
    },
    onSuccess: async (_, variables) => { await Promise.all([cache.invalidateQueries({ queryKey: ["internal-crm", "clients"] }), cache.invalidateQueries({ queryKey: ["internal-crm", "dashboard"] }), cache.invalidateQueries({ queryKey: ["internal-crm", "follow-ups"] })]); toast.success(`${variables.client.fullName} passe a l'etape ${variables.stage}`); },
    onError: (error: Error) => toast.error(error.message || "Deplacement impossible"),
  });
  const drop = (stage: string) => { if (dragged && normalizeStage(dragged.salesStage) !== stage) move.mutate({ client: dragged, stage }); setDragged(null); };
  const hot = clients.filter((client) => client.priority?.toLowerCase().includes("chaud")).length;
  const won = clients.filter((client) => normalizeStage(client.salesStage) === "Conclu gagne").length;
  const pipelineValue = clients.filter((client) => !["Conclu perdu", "Conclu gagne"].includes(normalizeStage(client.salesStage))).reduce((total, client) => total + Number(client.budgetMax ?? 0), 0);
  return <Page><div className="grid gap-3 sm:grid-cols-4"><Kpi label="Clients actifs" value={String(clients.length)} /><Kpi label="Leads chauds" value={String(hot)} tone="rouge" icon={<Flame className="size-4" />} /><Kpi label="Valeur potentielle" value={money(pipelineValue, "USD")} tone="or" /><Kpi label="Conclus gagnes" value={String(won)} tone="vert" /></div><Card titre="Pipeline commercial" sousTitre="Les changements d'etape declenchent les relances automatiques"><div className="border-b px-4 py-3"><div className="relative max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Rechercher un client..." value={search} onChange={(event) => setSearch(event.target.value)} /></div></div>{query.isLoading ? <div className="grid min-h-64 place-items-center"><LoaderCircle className="size-6 animate-spin text-muted-foreground" /></div> : <div className="overflow-x-auto"><div className="grid min-w-[3000px] grid-cols-12 gap-3 p-3">{stages.map((stage) => { const items = clients.filter((client) => normalizeStage(client.salesStage) === stage); return <section key={stage} onDragOver={(event) => event.preventDefault()} onDrop={() => drop(stage)} className="min-h-96 rounded-md border bg-muted/20"><header className="flex items-center justify-between border-b px-3 py-2"><h2 className="text-xs font-semibold">{stage}</h2><span className="num rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold">{items.length}</span></header><div className="space-y-2 p-2">{items.map((client) => <PipelineCard key={client.id} client={client} onDragStart={() => setDragged(client)} />)}{!items.length && <div className="rounded-md border border-dashed px-2 py-8 text-center text-[11px] text-muted-foreground">Aucun client</div>}</div></section>; })}</div></div>}</Card></Page>;
}
