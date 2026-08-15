import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, Kpi, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { StatusBadge, dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createInternalCrmFollowUp, deleteInternalCrmFollowUp, getInternalCrmFollowUps, getMatchingOptions, updateInternalCrmFollowUp, type InternalCrmFollowUp, type InternalCrmFollowUpPayload, type InternalCrmFollowUpStatus, type InternalCrmFollowUpType } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/follow-ups")({ head: () => ({ meta: [{ title: "Follow-ups — Agence Rose CRM" }] }), component: FollowUpsPage });

const typeLabels: Record<InternalCrmFollowUpType, string> = { CALL: "Appel", WHATSAPP: "WhatsApp", MEETING: "Réunion", VISIT: "Visite", OWNER_CONFIRMATION: "Confirmation propriétaire", PAYMENT_FOLLOW_UP: "Suivi paiement", GENERAL_REMINDER: "Rappel général" };
const statusLabels: Record<InternalCrmFollowUpStatus, string> = { PENDING: "À faire", COMPLETED: "Fait", POSTPONED: "Reporté", CANCELLED: "Annulé" };
const localDateTime = (date = new Date()) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const displayStatus = (item: InternalCrmFollowUp) => item.status === "PENDING" && new Date(item.dueAt) < new Date() ? "En retard" : statusLabels[item.status];

function FollowUpDialog({ open, onOpenChange, item }: { open: boolean; onOpenChange: (open: boolean) => void; item?: InternalCrmFollowUp | null }) {
  const options = useQuery({ queryKey: ["internal-crm", "matching", "options"], queryFn: getMatchingOptions, enabled: open });
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ clientId: "", propertyId: "NONE", type: "CALL" as InternalCrmFollowUpType, status: "PENDING" as InternalCrmFollowUpStatus, reason: "", result: "", dueAt: localDateTime() });
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  useEffect(() => { if (open) setForm(item ? { clientId: item.clientId, propertyId: item.propertyId ?? "NONE", type: item.type, status: item.status, reason: item.reason, result: item.result ?? "", dueAt: localDateTime(new Date(item.dueAt)) } : { clientId: options.data?.clients[0]?.id ?? "", propertyId: "NONE", type: "CALL", status: "PENDING", reason: "", result: "", dueAt: localDateTime() }); }, [item, open, options.data]);
  const save = useMutation({ mutationFn: (payload: InternalCrmFollowUpPayload) => item ? updateInternalCrmFollowUp(item.id, payload) : createInternalCrmFollowUp(payload), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["internal-crm", "follow-ups"] }); toast.success(item ? "Relance modifiée" : "Relance planifiée"); onOpenChange(false); }, onError: (error: Error) => toast.error(error.message) });
  function submit(event: FormEvent) { event.preventDefault(); if (!form.clientId || !form.reason.trim()) return toast.error("Client et raison obligatoires"); save.mutate({ clientId: form.clientId, propertyId: form.propertyId === "NONE" ? null : form.propertyId, type: form.type, status: form.status, reason: form.reason.trim(), result: form.result.trim() || null, dueAt: new Date(form.dueAt).toISOString() }); }
  const field = (label: string, child: React.ReactNode, wide = false) => <div className={`grid gap-1.5 ${wide ? "sm:col-span-2" : ""}`}><Label>{label}</Label>{child}</div>;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>{item ? "Modifier la relance" : "Nouvelle relance"}</DialogTitle><DialogDescription>Planifier la prochaine action commerciale.</DialogDescription></DialogHeader><form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
    {field("Client", <Select value={form.clientId} onValueChange={(v) => set("clientId", v)}><SelectTrigger><SelectValue placeholder="Client" /></SelectTrigger><SelectContent>{options.data?.clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.fullName}</SelectItem>)}</SelectContent></Select>)}
    {field("Bien", <Select value={form.propertyId} onValueChange={(v) => set("propertyId", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="NONE">Aucun bien</SelectItem>{options.data?.properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.reference} · {p.title}</SelectItem>)}</SelectContent></Select>)}
    {field("Type", <Select value={form.type} onValueChange={(v) => set("type", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(typeLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>)}
    {field("Statut", <Select value={form.status} onValueChange={(v) => set("status", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(statusLabels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent></Select>)}
    {field("Date et heure", <Input type="datetime-local" required value={form.dueAt} onChange={(e) => set("dueAt", e.target.value)} />)}
    {field("Raison", <Textarea required value={form.reason} onChange={(e) => set("reason", e.target.value)} />, true)}
    {field("Résultat", <Textarea value={form.result} onChange={(e) => set("result", e.target.value)} />, true)}
    <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button><Button type="submit" disabled={save.isPending}>{save.isPending && <LoaderCircle className="animate-spin" />}Enregistrer</Button></DialogFooter>
  </form></DialogContent></Dialog>;
}

function FollowUpsPage() {
  const queryClient = useQueryClient(); const [open, setOpen] = useState(false); const [editing, setEditing] = useState<InternalCrmFollowUp | null>(null);
  const query = useQuery({ queryKey: ["internal-crm", "follow-ups"], queryFn: () => getInternalCrmFollowUps({ limit: 100 }) });
  const update = useMutation({ mutationFn: ({ id, status }: { id: string; status: InternalCrmFollowUpStatus }) => updateInternalCrmFollowUp(id, { status }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["internal-crm", "follow-ups"] }) });
  const remove = useMutation({ mutationFn: deleteInternalCrmFollowUp, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["internal-crm", "follow-ups"] }); toast.success("Relance supprimée"); } });
  const items = query.data?.items ?? []; const count = (label: string) => items.filter((item) => displayStatus(item) === label).length;
  return <Page><div className="grid gap-3 sm:grid-cols-4"><Kpi label="À faire" value={String(count("À faire"))} tone="or" /><Kpi label="En retard" value={String(count("En retard"))} tone="rouge" /><Kpi label="Faits" value={String(count("Fait"))} tone="vert" /><Kpi label="Reportés" value={String(count("Reporté"))} /></div>
    <Card titre="Agenda des relances" sousTitre={`${items.length} relance${items.length === 1 ? "" : "s"}`} action={<Btn variant="primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-3.5" /> Nouvelle relance</Btn>}>
      {query.isLoading ? <div className="grid min-h-52 place-items-center"><LoaderCircle className="animate-spin" /></div> : items.length === 0 ? <div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucune relance planifiée.</div> : <Table><thead><tr><Th>Client</Th><Th>Priorité</Th><Th>Date</Th><Th>Type</Th><Th>Statut</Th><Th>Raison</Th><Th>Résultat</Th><Th>Actions</Th></tr></thead><tbody>{items.map((item) => <Tr key={item.id} className={displayStatus(item) === "En retard" ? "bg-primary/6" : undefined}><Td><div className="font-semibold">{item.client.fullName}</div><div className="text-xs text-muted-foreground">{item.property?.title ?? "—"}</div></Td><Td>{item.client.priority ? <StatusBadge value={item.client.priority} /> : "—"}</Td><Td className="whitespace-nowrap"><div>{dateFr(item.dueAt)}</div><div className="text-xs text-muted-foreground">{new Date(item.dueAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</div></Td><Td>{typeLabels[item.type]}</Td><Td><StatusBadge value={displayStatus(item)} /></Td><Td className="max-w-56 truncate text-muted-foreground">{item.reason}</Td><Td className="max-w-48 truncate text-muted-foreground">{item.result ?? "—"}</Td><Td><div className="flex gap-1">{item.status !== "COMPLETED" && <Button size="icon" variant="ghost" title="Marquer fait" onClick={() => update.mutate({ id: item.id, status: "COMPLETED" })}><Check /></Button>}<Button size="icon" variant="ghost" title="Modifier" onClick={() => { setEditing(item); setOpen(true); }}><Pencil /></Button><Button size="icon" variant="ghost" title="Supprimer" onClick={() => { if (window.confirm("Supprimer cette relance ?")) remove.mutate(item.id); }}><Trash2 className="text-destructive" /></Button></div></Td></Tr>)}</tbody></Table>}
    </Card><FollowUpDialog open={open} item={editing} onOpenChange={(value) => { setOpen(value); if (!value) setEditing(null); }} /></Page>;
}
