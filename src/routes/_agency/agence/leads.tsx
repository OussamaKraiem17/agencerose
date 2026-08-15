import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, RefreshCw, Target, Timer } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pill, SectionCard, StatutLeadBadge } from "@/features/agency/components/ui";
import { getAgencyDashboard, getAgencyLeads, updateAgencyLead, type AgencyLead } from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/leads")({
  head: () => ({ meta: [{ title: "Leads - Espace Pro Agence Rose" }] }),
  component: LeadsPage,
});

const statusLabel: Record<AgencyLead["status"], string> = {
  NEW: "Nouveau",
  CONTACTED: "Contacte",
  FOLLOW_UP: "Relance",
  CONVERTED: "Converti",
  LOST: "Perdu",
};

const sourceLabel: Record<string, string> = {
  PORTAL_CONTACT: "Site public",
  WHATSAPP: "WhatsApp",
  CALL: "Telephone",
  ESTIMATION_REQUEST: "Estimation",
  AGENCY_DIRECTORY: "Annuaire agence",
  REFERRAL: "Recommandation",
  OTHER: "Autre",
};

function LeadsPage() {
  const [agent, setAgent] = useState("tous");
  const [status, setStatus] = useState("tous");
  const queryClient = useQueryClient();
  const leadsQuery = useQuery({
    queryKey: ["agency", "leads", agent, status],
    queryFn: () => getAgencyLeads({ agentId: agent === "tous" ? undefined : agent, status: status === "tous" ? undefined : status, limit: 100 }),
  });
  const dashboardQuery = useQuery({ queryKey: ["agency", "dashboard", "30d"], queryFn: () => getAgencyDashboard("30d") });
  const mutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus: AgencyLead["status"] }) => updateAgencyLead(id, { status: nextStatus }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["agency", "leads"] }),
  });

  const leads = leadsQuery.data?.items ?? [];
  const agents = useMemo(() => {
    const byId = new Map<string, string>();
    leads.forEach((lead) => {
      if (lead.agent) byId.set(lead.agent.id, `${lead.agent.user.firstName} ${lead.agent.user.lastName}`.trim());
    });
    return Array.from(byId, ([id, name]) => ({ id, name }));
  }, [leads]);
  const converted = leads.filter((lead) => lead.status === "CONVERTED").length;
  const newLeads = leads.filter((lead) => lead.status === "NEW").length;
  const total = dashboardQuery.data?.kpis.leads ?? leadsQuery.data?.total ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Target className="size-4" />} label="Taux de conversion" value={leads.length ? `${((converted / leads.length) * 100).toFixed(1)} %` : "0 %"} detail={`${converted} lead(s) converti(s)`} />
        <Metric icon={<Timer className="size-4" />} label="Leads a traiter" value={String(newLeads)} detail="Nouvelles demandes automatiques" />
        <Metric label="Leads actifs" value={String(leads.filter((lead) => lead.status !== "LOST" && lead.status !== "CONVERTED").length)} detail="Dans le pipeline commercial" />
        <Metric label="Leads ce mois-ci" value={String(total)} detail="Synchronises avec le backend" />
      </div>

      <SectionCard
        titre="Demandes recues"
        description={`${leads.length} leads affiches`}
        action={<>
          <Button variant="outline" size="icon" onClick={() => leadsQuery.refetch()} disabled={leadsQuery.isFetching} title="Actualiser"><RefreshCw className={`size-4 ${leadsQuery.isFetching ? "animate-spin" : ""}`} /></Button>
          <Select value={agent} onValueChange={setAgent}><SelectTrigger className="w-[190px]"><SelectValue placeholder="Agent" /></SelectTrigger><SelectContent><SelectItem value="tous">Tous les agents</SelectItem>{agents.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent></Select>
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-[160px]"><SelectValue placeholder="Statut" /></SelectTrigger><SelectContent><SelectItem value="tous">Tous les statuts</SelectItem>{Object.entries(statusLabel).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select>
        </>}
      >
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Contact</TableHead><TableHead>Bien concerne</TableHead><TableHead>Source</TableHead><TableHead>Recu le</TableHead><TableHead>Assigne a</TableHead><TableHead>Priorite</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {leadsQuery.isLoading ? <TableRow><TableCell colSpan={8}>Chargement des leads...</TableCell></TableRow> : leads.length === 0 ? <TableRow><TableCell colSpan={8}>Aucun lead trouve.</TableCell></TableRow> : leads.map((lead) => {
                const agentName = lead.agent ? `${lead.agent.user.firstName} ${lead.agent.user.lastName}`.trim() : "Non assigne";
                const initials = lead.agent ? `${lead.agent.user.firstName[0] ?? ""}${lead.agent.user.lastName[0] ?? ""}` : "--";
                return <TableRow key={lead.id}>
                  <TableCell><p className="text-sm font-semibold">{lead.fullName || lead.email || lead.phone || "Contact sans nom"}</p><p className="text-xs text-muted-foreground">{lead.phone || lead.email || lead.id.slice(0, 8)}</p></TableCell>
                  <TableCell className="text-sm">{lead.property ? `${lead.property.reference} - ${lead.property.title}` : "Demande generale"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{sourceLabel[lead.source] ?? lead.source}</TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{new Date(lead.createdAt).toLocaleString("fr-FR")}</TableCell>
                  <TableCell><div className="flex items-center gap-2"><Avatar className="size-7"><AvatarFallback className="text-[0.65rem] font-semibold">{initials}</AvatarFallback></Avatar><span className="whitespace-nowrap text-sm">{agentName}</span></div></TableCell>
                  <TableCell><Pill tone={lead.status === "NEW" ? "warning" : "neutral"}>{lead.score && lead.score >= 70 ? "Haute" : lead.status === "NEW" ? "A traiter" : "Normale"}</Pill></TableCell>
                  <TableCell><StatutLeadBadge statut={statusLabel[lead.status] as any} /></TableCell>
                  <TableCell className="text-right"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onClick={() => mutation.mutate({ id: lead.id, nextStatus: "CONTACTED" })}>Marquer comme contacte</DropdownMenuItem><DropdownMenuItem onClick={() => mutation.mutate({ id: lead.id, nextStatus: "FOLLOW_UP" })}>Planifier une relance</DropdownMenuItem><DropdownMenuItem onClick={() => mutation.mutate({ id: lead.id, nextStatus: "CONVERTED" })}>Marquer comme converti</DropdownMenuItem><DropdownMenuItem className="text-destructive" onClick={() => mutation.mutate({ id: lead.id, nextStatus: "LOST" })}>Marquer comme perdu</DropdownMenuItem></DropdownMenuContent></DropdownMenu></TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
        </div>
      </SectionCard>
    </div>
  );
}

function Metric({ icon, label, value, detail }: { icon?: React.ReactNode; label: string; value: string; detail: string }) {
  return <div className="rounded-lg border bg-card p-4 shadow-card"><div className="flex items-center gap-2 text-sm text-muted-foreground">{icon}{label}</div><p className="mt-2 font-display text-3xl font-extrabold">{value}</p><p className="text-xs text-muted-foreground">{detail}</p></div>;
}
