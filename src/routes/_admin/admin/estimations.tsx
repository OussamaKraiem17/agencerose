import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Image as ImageIcon, Mail, MessageSquare, Phone, RefreshCw, Send, UserRound } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Panneau, Pastille, StatCard, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getAdminEstimationAssignees, getAdminEstimationRequests, sendAdminEstimationMessage, updateAdminEstimationRequest, type AdminEstimationRequest, type EstimationRequestStatus } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/estimations")({
  head: () => ({ meta: [{ title: "Demandes d'estimation - Administration Agence Rose" }] }),
  component: EstimationsPage,
});

const statuses: Array<{ value: EstimationRequestStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "Toutes" }, { value: "NEW", label: "Nouvelles" }, { value: "IN_REVIEW", label: "En étude" }, { value: "CONTACTED", label: "Contactées" }, { value: "COMPLETED", label: "Terminées" }, { value: "ARCHIVED", label: "Archivées" },
];
const statusLabel = Object.fromEntries(statuses.map((item) => [item.value, item.label])) as Record<string, string>;

function EstimationsPage() {
  const [status, setStatus] = useState<EstimationRequestStatus | "ALL">("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [messageTarget, setMessageTarget] = useState<AdminEstimationRequest | null>(null);
  const [messageDraft, setMessageDraft] = useState("");
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "estimations", status], queryFn: () => getAdminEstimationRequests(status === "ALL" ? undefined : status), refetchInterval: 30_000 });
  const assignees = useQuery({ queryKey: ["admin", "estimations", "assignees"], queryFn: getAdminEstimationAssignees, staleTime: 60_000 });
  const update = useMutation({ mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updateAdminEstimationRequest>[1] }) => updateAdminEstimationRequest(id, payload), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin", "estimations"] }); toast.success("Demande mise à jour"); }, onError: (error) => toast.error(error instanceof Error ? error.message : "Mise à jour impossible") });
  const message = useMutation({ mutationFn: ({ id, content }: { id: string; content: string }) => sendAdminEstimationMessage(id, content), onSuccess: () => { setMessageTarget(null); setMessageDraft(""); void queryClient.invalidateQueries({ queryKey: ["admin", "estimations"] }); toast.success("Message envoyé"); }, onError: (error) => toast.error(error instanceof Error ? error.message : "Envoi impossible") });
  const items = query.data?.items ?? [];
  const busy = update.isPending || message.isPending;

  return <>
    <PageHeader titre="Demandes d'estimation" code="EST-001" description="Analysez les biens soumis par les propriétaires et affectez chaque dossier à un membre CRM." actions={<Button size="sm" variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}><RefreshCw className={query.isFetching ? "size-3.5 animate-spin" : "size-3.5"} /> Actualiser</Button>} />
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4"><StatCard label="Dossiers" valeur={String(query.data?.total ?? 0)} detail="Selon le filtre actif" /><StatCard label="Nouvelles" valeur={String(query.data?.pending ?? 0)} detail="À prendre en charge" ton="rouge" /><StatCard label="En étude" valeur={String(items.filter((item) => item.status === "IN_REVIEW").length)} detail="Analyse en cours" ton="or" /><StatCard label="Assignées" valeur={String(items.filter((item) => item.assignedTo).length)} detail="Avec un responsable CRM" ton="vert" /></div>
    <div className="mb-3 flex flex-wrap gap-2">{statuses.map((item) => <button key={item.value} type="button" onClick={() => setStatus(item.value)} className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold ${status === item.value ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-secondary"}`}>{item.label}</button>)}</div>
    {query.isLoading ? <Panneau className="grid min-h-56 place-items-center text-sm text-muted-foreground">Chargement des demandes…</Panneau> : query.error ? <Panneau className="p-8 text-center text-sm text-destructive">Impossible de charger les demandes d'estimation.</Panneau> : <Tableau tableClassName="min-w-[1180px]"><thead><tr><Th>Demandeur</Th><Th>Localisation</Th><Th>Bien</Th><Th>Reçue le</Th><Th>Statut</Th><Th>Responsable CRM</Th><Th /></tr></thead><tbody>{items.map((item) => <EstimationRow key={item.id} item={item} expanded={expanded === item.id} assignees={assignees.data ?? []} busy={busy} onExpand={() => setExpanded(expanded === item.id ? null : item.id)} onAssign={(assignedToId) => update.mutate({ id: item.id, payload: { assignedToId, status: assignedToId ? "IN_REVIEW" : item.status } })} onStatus={(next) => update.mutate({ id: item.id, payload: { status: next } })} onMessage={() => setMessageTarget(item)} />)}{!items.length ? <tr><Td colSpan={7} className="py-12 text-center text-muted-foreground">Aucune demande d'estimation.</Td></tr> : null}</tbody></Tableau>}
    <Dialog open={Boolean(messageTarget)} onOpenChange={(open) => { if (!open) { setMessageTarget(null); setMessageDraft(""); } }}><DialogContent className="max-w-lg"><DialogHeader><DialogTitle>Écrire au demandeur</DialogTitle><DialogDescription>{messageTarget ? `Votre message sera envoyé à ${messageTarget.fullName}.` : ""}</DialogDescription></DialogHeader><Textarea value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder="Bonjour, concernant votre demande d'estimation..." className="min-h-32" autoFocus /><DialogFooter><Button variant="outline" onClick={() => setMessageTarget(null)}>Annuler</Button><Button disabled={!messageDraft.trim() || message.isPending || !messageTarget?.user} onClick={() => messageTarget && message.mutate({ id: messageTarget.id, content: messageDraft.trim() })}>{message.isPending ? <RefreshCw className="size-4 animate-spin" /> : <Send className="size-4" />} Envoyer</Button></DialogFooter>{messageTarget && !messageTarget.user ? <p className="text-xs text-muted-foreground">Ce demandeur n'a pas encore de compte AgenceRose. Utilisez son e-mail ou son téléphone pour le contacter.</p> : null}</DialogContent></Dialog>
  </>;
}

function EstimationRow({ item, expanded, assignees, busy, onExpand, onAssign, onStatus, onMessage }: { item: AdminEstimationRequest; expanded: boolean; assignees: Array<{ id: string; firstName: string; lastName: string; email?: string | null }>; busy: boolean; onExpand: () => void; onAssign: (id: string | null) => void; onStatus: (status: EstimationRequestStatus) => void; onMessage: () => void }) {
  const details = item.details;
  return <>
    <EstimationImages item={item} expanded={expanded} />
    <tr className="hover:bg-secondary/40"><Td><button type="button" className="flex items-center gap-2 text-left" onClick={onExpand}><ChevronDown className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} /><span><span className="block font-semibold">{item.fullName}</span><span className="text-[11px] text-muted-foreground">{item.email}</span></span></button></Td><Td><span className="block font-medium">{details.city}</span><span className="text-[11px] text-muted-foreground">{details.commune || details.neighborhood || details.address}</span></Td><Td><span className="block font-semibold">{propertyType(details.propertyType)}</span><span className="text-[11px] text-muted-foreground">{details.surfaceArea} m² · {details.bedrooms || 0} ch.</span></Td><Td className="whitespace-nowrap text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString("fr-FR")}</Td><Td><Select value={item.status} onValueChange={(value) => onStatus(value as EstimationRequestStatus)} disabled={busy}><SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger><SelectContent>{statuses.filter((entry) => entry.value !== "ALL").map((entry) => <SelectItem key={entry.value} value={entry.value}>{entry.label}</SelectItem>)}</SelectContent></Select></Td><Td><Select value={item.assignedTo?.id ?? "UNASSIGNED"} onValueChange={(value) => onAssign(value === "UNASSIGNED" ? null : value)} disabled={busy}><SelectTrigger className="h-8 w-44 text-xs"><SelectValue placeholder="Non affectée" /></SelectTrigger><SelectContent><SelectItem value="UNASSIGNED">Non affectée</SelectItem>{assignees.map((assignee) => <SelectItem key={assignee.id} value={assignee.id}>{assignee.firstName} {assignee.lastName}</SelectItem>)}</SelectContent></Select></Td><Td className="text-right"><Button size="sm" variant="ghost" onClick={onMessage} disabled={busy || !item.user}><MessageSquare className="size-3.5" /> Message</Button></Td></tr>
    {expanded ? <tr className="bg-secondary/25"><Td colSpan={7}><div className="grid gap-4 py-2 lg:grid-cols-[1fr_1fr_1fr]"><div className="space-y-1 text-sm"><p className="font-semibold">Contact</p><a className="flex items-center gap-1.5 text-muted-foreground hover:text-primary" href={`mailto:${item.email}`}><Mail className="size-3.5" />{item.email}</a><a className="flex items-center gap-1.5 text-muted-foreground hover:text-primary" href={`tel:${item.phone}`}><Phone className="size-3.5" />{item.phone}</a></div><div className="space-y-1 text-sm"><p className="font-semibold">Détails</p><p className="text-muted-foreground">{details.address}, {details.city}</p><p className="text-muted-foreground">{details.condition} · {details.occupancy}</p><p className="text-muted-foreground">{details.amenities?.join(", ") || "Aucun équipement renseigné"}</p></div><div className="space-y-1 text-sm"><p className="font-semibold">Projet du propriétaire</p><p className="text-muted-foreground">{details.transactionType} · {details.currency} {details.desiredPrice || "Prix non communiqué"}</p><p className="whitespace-pre-wrap text-muted-foreground">{details.description || "Aucune description complémentaire."}</p>{item.adminNotes ? <p className="border-t border-border pt-2 text-muted-foreground">Note admin: {item.adminNotes}</p> : null}</div></div></Td></tr> : null}
  </>;
}

function EstimationImages({ item, expanded }: { item: AdminEstimationRequest; expanded: boolean }) {
  if (!expanded || !item.images?.length) return null;
  return <tr className="bg-secondary/25"><Td colSpan={7}><div className="border-t border-border pt-3"><p className="mb-2 flex items-center gap-2 text-sm font-semibold"><ImageIcon className="size-4" /> Photos ({item.images.length})</p><div className="flex flex-wrap gap-3">{item.images.map((image) => <a key={image.key} href={image.url} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border border-border"><img src={image.url} alt={image.originalName || "Photo du bien"} className="size-24 object-cover transition-transform hover:scale-105" /></a>)}</div></div></Td></tr>;
}

function propertyType(value: string) { return ({ APARTMENT: "Appartement", HOUSE: "Maison", VILLA: "Villa", LAND: "Terrain", COMMERCIAL: "Local commercial", OFFICE: "Bureau" } as Record<string, string>)[value] ?? value; }
