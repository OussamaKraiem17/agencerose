import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, ClipboardList, Image as ImageIcon, LoaderCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, Kpi, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { StatusBadge, dateFr } from "@/components/crm/primitives";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getCrmEstimationRequests, updateCrmEstimationRequest, type AdminEstimationRequest, type EstimationRequestStatus } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/estimations")({
  head: () => ({ meta: [{ title: "Demandes d'estimation — Agence Rose CRM" }] }),
  component: CrmEstimationsPage,
});

const statuses: Array<{ value: EstimationRequestStatus; label: string }> = [
  { value: "NEW", label: "Nouvelle" },
  { value: "IN_REVIEW", label: "En étude" },
  { value: "CONTACTED", label: "Contactée" },
  { value: "COMPLETED", label: "Terminée" },
  { value: "ARCHIVED", label: "Archivée" },
];
const propertyType = (value: string) => ({ APARTMENT: "Appartement", HOUSE: "Maison", VILLA: "Villa", LAND: "Terrain", COMMERCIAL: "Local commercial", OFFICE: "Bureau" } as Record<string, string>)[value] ?? value;

function CrmEstimationsPage() {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState<string | null>(null);
  const query = useQuery({ queryKey: ["internal-crm", "estimations"], queryFn: () => getCrmEstimationRequests() });
  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { status?: EstimationRequestStatus; adminNotes?: string | null } }) => updateCrmEstimationRequest(id, payload),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["internal-crm", "estimations"] }); toast.success("Demande mise à jour"); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Mise à jour impossible"),
  });
  const items = query.data?.items ?? [];
  const count = (status: EstimationRequestStatus) => items.filter((item) => item.status === status).length;
  return <div className="p-4 lg:p-6"><div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><ClipboardList className="size-5" /></span><div><h1 className="text-xl font-bold">Demandes d'estimation</h1><p className="text-sm text-muted-foreground">Dossiers qui vous sont affectés par l'administration.</p></div></div>
    <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4"><Kpi label="Total" value={String(items.length)} detail="Mes dossiers" /><Kpi label="Nouvelles" value={String(count("NEW"))} tone="rouge" /><Kpi label="En étude" value={String(count("IN_REVIEW"))} tone="or" /><Kpi label="Terminées" value={String(count("COMPLETED"))} tone="vert" /></div>
    <Card titre="Mes demandes affectées" sousTitre={`${items.length} dossier${items.length === 1 ? "" : "s"}`}>
      {query.isLoading ? <div className="grid min-h-52 place-items-center"><LoaderCircle className="animate-spin" /></div> : query.error ? <div className="p-8 text-center text-sm text-destructive">Impossible de charger vos demandes d'estimation.</div> : !items.length ? <div className="p-12 text-center text-sm text-muted-foreground">Aucune demande ne vous est affectée pour le moment.</div> : <Table><thead><tr><Th>Demandeur</Th><Th>Bien</Th><Th>Localisation</Th><Th>Reçue le</Th><Th>Statut</Th><Th /></tr></thead><tbody>{items.map((item) => <EstimationRow key={item.id} item={item} expanded={expanded === item.id} busy={update.isPending} onExpand={() => setExpanded(expanded === item.id ? null : item.id)} onStatus={(status) => update.mutate({ id: item.id, payload: { status } })} onNotes={(adminNotes) => update.mutate({ id: item.id, payload: { adminNotes } })} />)}</tbody></Table>}
    </Card>
  </div>;
}

function EstimationRow({ item, expanded, busy, onExpand, onStatus, onNotes }: { item: AdminEstimationRequest; expanded: boolean; busy: boolean; onExpand: () => void; onStatus: (status: EstimationRequestStatus) => void; onNotes: (notes: string | null) => void }) {
  const details = item.details;
  const [notes, setNotes] = useState(item.adminNotes ?? "");
  return <>
    <Tr><Td><button type="button" className="flex items-center gap-2 text-left" onClick={onExpand}><ChevronDown className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`} /><span><span className="block font-semibold">{item.fullName}</span><span className="text-[11px] text-muted-foreground">{item.email}</span></span></button></Td><Td><span className="font-semibold">{propertyType(details.propertyType)}</span><span className="block text-[11px] text-muted-foreground">{details.surfaceArea} m² · {details.bedrooms || 0} ch.</span></Td><Td><span className="font-medium">{details.city}</span><span className="block text-[11px] text-muted-foreground">{details.commune || details.neighborhood || details.address}</span></Td><Td className="whitespace-nowrap text-xs text-muted-foreground">{dateFr(item.createdAt)}</Td><Td><Select value={item.status} onValueChange={(value) => onStatus(value as EstimationRequestStatus)} disabled={busy}><SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger><SelectContent>{statuses.map((status) => <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>)}</SelectContent></Select></Td><Td /></Tr>
    {expanded ? <tr className="bg-muted/30"><Td colSpan={6}><div className="grid gap-5 py-3 lg:grid-cols-2"><div className="space-y-2 text-sm"><p className="font-semibold">Détails du bien</p><p className="text-muted-foreground">{details.address}, {details.city}</p><p className="text-muted-foreground">{details.condition} · {details.occupancy}</p><p className="text-muted-foreground">{details.amenities?.join(", ") || "Aucun équipement renseigné"}</p><p className="whitespace-pre-wrap text-muted-foreground">{details.description || "Aucune description complémentaire."}</p></div><div className="space-y-2"><p className="font-semibold text-sm">Note de suivi</p><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Ajouter une note pour l'administration…" className="min-h-24 bg-background" /><Btn variant="outline" disabled={busy || notes === (item.adminNotes ?? "")} onClick={() => onNotes(notes.trim() || null)}><Save className="size-3.5" /> Enregistrer la note</Btn></div></div>{item.images?.length ? <div className="border-t border-border pt-3"><p className="mb-2 flex items-center gap-2 text-sm font-semibold"><ImageIcon className="size-4" /> Photos ({item.images.length})</p><div className="flex flex-wrap gap-3">{item.images.map((image) => <a key={image.key} href={image.url} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border border-border"><img src={image.url} alt={image.originalName || "Photo du bien"} className="size-20 object-cover" /></a>)}</div></div> : null}</Td></tr> : null}
  </>;
}
