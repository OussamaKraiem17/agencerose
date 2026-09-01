import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { CrmChoiceSelect } from "@/components/crm/choice-select";
import { PreferredLocationPicker } from "@/components/crm/preferred-location-picker";
import { StatusBadge, dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CRM_LEAD_SOURCES, CRM_PRIORITIES, CRM_PROPERTY_TYPES, CRM_SALES_STAGES, CRM_TRANSACTION_TYPES, CRM_URGENCIES } from "@/data/crm-options";
import { createInternalCrmClient, getInternalCrmClients, updateInternalCrmClient, type CreateInternalCrmClientPayload, type InternalCrmClient } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/hot-leads")({
  head: () => ({ meta: [{ title: "Hot leads — Agence Rose CRM" }] }),
  component: HotLeadsPage,
});

const urgencyOrder: Record<string, number> = { "Immédiat": 0, "Cette semaine": 1, "Ce mois": 2, Flexible: 3 };

function money(value: number | string | null | undefined, currency: "USD" | "CDF") {
  if (value == null) return "—";
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(value));
}

function NewLeadDialog({ open, onOpenChange, lead }: { open: boolean; onOpenChange: (open: boolean) => void; lead?: InternalCrmClient | null }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", source: "", transaction: "Location", propertyType: "", location: "", preferredLatitude: "", preferredLongitude: "", preferredRadiusKm: "", budgetMax: "", currency: "USD" as "USD" | "CDF", urgency: "Immédiat", priority: "Chaud", stage: "Nouveau", nextFollowUpAt: "" });
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  useEffect(() => {
    if (!open) return;
    setForm(lead ? {
      fullName: lead.fullName, phone: lead.phone ?? "", email: lead.email ?? "", source: lead.leadSource ?? "",
      transaction: lead.requirementTransactionType ?? "Location", propertyType: lead.propertyTypeNeeded ?? "",
      location: lead.preferredLocation ?? "", preferredLatitude: lead.preferredLatitude?.toString() ?? "", preferredLongitude: lead.preferredLongitude?.toString() ?? "", preferredRadiusKm: lead.preferredRadiusKm?.toString() ?? "", budgetMax: lead.budgetMax?.toString() ?? "", currency: lead.currency,
      urgency: lead.urgency ?? "Immédiat", priority: lead.priority ?? "Chaud", stage: lead.salesStage ?? "Nouveau",
      nextFollowUpAt: lead.nextFollowUpAt ? new Date(new Date(lead.nextFollowUpAt).getTime() - new Date(lead.nextFollowUpAt).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "",
    } : { fullName: "", phone: "", email: "", source: "", transaction: "Location", propertyType: "", location: "", preferredLatitude: "", preferredLongitude: "", preferredRadiusKm: "", budgetMax: "", currency: "USD", urgency: "Immédiat", priority: "Chaud", stage: "Nouveau", nextFollowUpAt: "" });
  }, [lead, open]);
  const save = useMutation({
    mutationFn: (payload: CreateInternalCrmClientPayload) => lead ? updateInternalCrmClient(lead.id, payload) : createInternalCrmClient(payload),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["internal-crm", "clients"] }); toast.success(lead ? "Lead modifié" : "Lead ajouté"); onOpenChange(false); },
    onError: (error: Error) => toast.error(error.message || "Impossible d’ajouter le lead"),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.fullName.trim()) return toast.error("Le nom est obligatoire");
    if (!form.phone.trim() && !form.email.trim()) return toast.error("Ajoutez un téléphone ou un email");
    const payload: CreateInternalCrmClientPayload = {
      fullName: form.fullName.trim(), phone: form.phone.trim() || undefined, email: form.email.trim() || undefined,
      leadSource: form.source.trim() || undefined, requirementTransactionType: form.transaction,
      propertyTypeNeeded: form.propertyType.trim() || undefined, preferredLocation: form.location.trim() || undefined,
      preferredLatitude: form.preferredLatitude ? Number(form.preferredLatitude) : null,
      preferredLongitude: form.preferredLongitude ? Number(form.preferredLongitude) : null,
      preferredRadiusKm: form.preferredRadiusKm ? Number(form.preferredRadiusKm) : null,
      budgetMax: form.budgetMax ? Number(form.budgetMax) : undefined, currency: form.currency,
      urgency: form.urgency, priority: form.priority, salesStage: form.stage,
      nextFollowUpAt: form.nextFollowUpAt ? new Date(form.nextFollowUpAt).toISOString() : undefined,
    };
    save.mutate(payload);
  }
  const field = (label: string, child: React.ReactNode) => <div className="grid gap-1.5"><Label>{label}</Label>{child}</div>;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>{lead ? "Modifier le lead" : "Nouveau lead"}</DialogTitle><DialogDescription>{lead ? "Mettre à jour les informations commerciales du prospect." : "Créer un prospect prioritaire dans le CRM."}</DialogDescription></DialogHeader><form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
    {field("Nom complet", <Input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />)}
    {field("Téléphone", <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />)}
    {field("Email", <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />)}
    {field("Source", <CrmChoiceSelect value={form.source} onValueChange={(v) => set("source", v)} options={CRM_LEAD_SOURCES} allowEmpty />)}
    {field("Transaction", <CrmChoiceSelect value={form.transaction} onValueChange={(v) => set("transaction", v)} options={CRM_TRANSACTION_TYPES} />)}
    {field("Type de bien", <CrmChoiceSelect value={form.propertyType} onValueChange={(v) => set("propertyType", v)} options={CRM_PROPERTY_TYPES} allowEmpty />)}
    {field("Localisation", <div className="grid gap-1.5"><div className="flex gap-2"><Input value={form.location} onChange={(e) => setForm((current) => ({ ...current, location: e.target.value, preferredLatitude: "", preferredLongitude: "", preferredRadiusKm: "" }))} /><PreferredLocationPicker value={{ label: form.location, latitude: form.preferredLatitude ? Number(form.preferredLatitude) : undefined, longitude: form.preferredLongitude ? Number(form.preferredLongitude) : undefined, radiusKm: form.preferredRadiusKm ? Number(form.preferredRadiusKm) : undefined }} onChange={(location) => setForm((current) => ({ ...current, location: location.label, preferredLatitude: location.latitude?.toString() ?? "", preferredLongitude: location.longitude?.toString() ?? "", preferredRadiusKm: location.radiusKm?.toString() ?? "" }))} /></div>{form.preferredRadiusKm ? <p className="text-xs text-muted-foreground">Rayon sélectionné : {form.preferredRadiusKm} km</p> : null}</div>)}
    {field("Budget maximum", <Input type="number" min="0" value={form.budgetMax} onChange={(e) => set("budgetMax", e.target.value)} />)}
    {field("Devise", <Select value={form.currency} onValueChange={(v) => set("currency", v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="CDF">CDF</SelectItem></SelectContent></Select>)}
    {field("Urgence", <CrmChoiceSelect value={form.urgency} onValueChange={(v) => set("urgency", v)} options={CRM_URGENCIES} />)}
    {field("Priorité", <CrmChoiceSelect value={form.priority} onValueChange={(v) => set("priority", v)} options={CRM_PRIORITIES} />)}
    {field("Étape", <CrmChoiceSelect value={form.stage} onValueChange={(v) => set("stage", v)} options={CRM_SALES_STAGES} />)}
    {field("Prochain suivi", <Input type="datetime-local" value={form.nextFollowUpAt} onChange={(e) => set("nextFollowUpAt", e.target.value)} />)}
    <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button><Button type="submit" disabled={save.isPending}>{save.isPending && <LoaderCircle className="animate-spin" />}{lead ? "Enregistrer" : "Ajouter le lead"}</Button></DialogFooter>
  </form></DialogContent></Dialog>;
}

function LeadDetails({ lead, onClose, onEdit }: { lead: InternalCrmClient; onClose: () => void; onEdit: () => void }) {
  const item = (label: string, value: React.ReactNode) => <div className="rounded-lg border bg-muted/20 px-3 py-2.5"><div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 text-sm font-medium">{value || "—"}</div></div>;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>{lead.fullName}</DialogTitle><DialogDescription>{[lead.company, lead.role, lead.clientType].filter(Boolean).join(" · ") || "Fiche lead CRM"}</DialogDescription></DialogHeader><div className="flex flex-wrap gap-2">{lead.priority && <StatusBadge value={lead.priority} />}{lead.urgency && <StatusBadge value={lead.urgency} />}{lead.salesStage && <StatusBadge value={lead.salesStage} />}</div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{item("Téléphone", lead.phone)}{item("Email", lead.email)}{item("WhatsApp", lead.whatsapp)}{item("Source", lead.leadSource)}{item("Transaction", lead.requirementTransactionType)}{item("Type de bien", lead.propertyTypeNeeded)}{item("Localisation", lead.preferredLocation)}{item("Rayon recherché", lead.preferredRadiusKm ? `${lead.preferredRadiusKm} km` : null)}{item("Budget maximum", lead.budgetMax != null ? money(lead.budgetMax, lead.currency) : null)}{item("Chambres", lead.bedroomsNeeded)}{item("Salles de bain", lead.bathroomsNeeded)}{item("Prochain suivi", lead.nextFollowUpAt ? dateFr(lead.nextFollowUpAt) : null)}{item("Décideur", lead.decisionMaker ? "Oui" : "Non")}</div>{lead.notes && <div className="whitespace-pre-wrap rounded-lg border bg-muted/20 px-4 py-3 text-sm">{lead.notes}</div>}<DialogFooter><Button variant="outline" onClick={onClose}>Fermer</Button><Button onClick={onEdit}>Modifier le lead</Button></DialogFooter></DialogContent></Dialog>;
}

function HotLeadsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<InternalCrmClient | null>(null);
  const [editing, setEditing] = useState<InternalCrmClient | null>(null);
  const query = useQuery({ queryKey: ["internal-crm", "clients", "hot"], queryFn: () => getInternalCrmClients({ limit: 100 }) });
  const leads = (query.data?.items ?? []).filter((client) => client.priority === "Chaud").sort((a, b) => (urgencyOrder[a.urgency ?? "Flexible"] ?? 9) - (urgencyOrder[b.urgency ?? "Flexible"] ?? 9));
  return <Page><Card titre={`${leads.length} hot lead${leads.length === 1 ? "" : "s"}`} sousTitre="Prospects prioritaires classés par urgence" action={<Btn variant="primary" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="size-3.5" /> Nouveau lead</Btn>}>
    {query.isLoading ? <div className="grid min-h-52 place-items-center"><LoaderCircle className="animate-spin" /></div> : leads.length === 0 ? <div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucun hot lead enregistré.</div> : <Table><thead><tr><Th>Urgence</Th><Th>Nom</Th><Th>Contact</Th><Th>Budget max</Th><Th>Besoins</Th><Th>Étape</Th><Th>Prochain suivi</Th></tr></thead><tbody>{leads.map((lead) => <Tr key={lead.id} tabIndex={0} className={`cursor-pointer ${lead.urgency === "Immédiat" ? "bg-primary/6" : ""}`} onClick={() => setSelected(lead)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelected(lead); }}><Td><StatusBadge value={lead.urgency ?? "Flexible"} /></Td><Td className="font-semibold">{lead.fullName}</Td><Td className="text-muted-foreground">{lead.phone ?? lead.email ?? "—"}</Td><Td className="whitespace-nowrap">{money(lead.budgetMax, lead.currency)}</Td><Td className="max-w-64 truncate text-muted-foreground">{[lead.propertyTypeNeeded, lead.preferredLocation].filter(Boolean).join(" · ") || "—"}</Td><Td><StatusBadge value={lead.salesStage ?? "Nouveau"} /></Td><Td>{lead.nextFollowUpAt ? dateFr(lead.nextFollowUpAt) : "—"}</Td></Tr>)}</tbody></Table>}
  </Card><NewLeadDialog open={open} lead={editing} onOpenChange={(value) => { setOpen(value); if (!value) setEditing(null); }} />{selected && <LeadDetails lead={selected} onClose={() => setSelected(null)} onEdit={() => { setEditing(selected); setSelected(null); setOpen(true); }} />}</Page>;
}
