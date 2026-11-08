import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Archive, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { CrmChoiceSelect, type CrmChoiceOption } from "@/components/crm/choice-select";
import { PreferredLocationPicker } from "@/components/crm/preferred-location-picker";
import { StatusBadge, dateFr, usd } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CRM_CLIENT_TYPES, CRM_CONTACT_METHODS, CRM_LEAD_SOURCES, CRM_PREFERENCES, CRM_PRIORITIES, CRM_PROPERTY_TYPES, CRM_SALES_STAGES, CRM_TRANSACTION_TYPES, CRM_URGENCIES } from "@/data/crm-options";
import { archiveInternalCrmClient, createInternalCrmClient, deleteInternalCrmClient, getInternalCrmClients, updateInternalCrmClient, type CreateInternalCrmClientPayload, type InternalCrmClient } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/clients")({
  head: () => ({ meta: [{ title: "Clients — Agence Rose CRM" }] }),
  component: ClientsPage,
});

type FormState = {
  fullName: string; email: string; phone: string; whatsapp: string; birthday: string;
  nationality: string; company: string; role: string; clientType: string; familySize: string;
  importantThings: string; requirementTransactionType: string; propertyTypeNeeded: string;
  urgency: string; preferredLocation: string; preferredLatitude: string; preferredLongitude: string; preferredRadiusKm: string; budgetMin: string; budgetMax: string; currency: "USD" | "CDF";
  bedroomsNeeded: string; bathroomsNeeded: string; furnishedPreference: string;
  generatorPreference: string; parkingPreference: string; leadSource: string; priority: string;
  salesStage: string; decisionMaker: string; nextFollowUpAt: string; preferredContact: string; notes: string;
};

const initialForm: FormState = {
  fullName: "", email: "", phone: "", whatsapp: "", birthday: "", nationality: "", company: "", role: "",
  clientType: "Particulier", familySize: "", importantThings: "", requirementTransactionType: "Location",
  propertyTypeNeeded: "", urgency: "Flexible", preferredLocation: "", preferredLatitude: "", preferredLongitude: "", preferredRadiusKm: "", budgetMin: "", budgetMax: "", currency: "USD",
  bedroomsNeeded: "", bathroomsNeeded: "", furnishedPreference: "Indifférent", generatorPreference: "Indifférent",
  parkingPreference: "Indifférent", leadSource: "", priority: "Tiède", salesStage: "Nouveau", decisionMaker: "false",
  nextFollowUpAt: "", preferredContact: "Appel", notes: "",
};

function formFromClient(client: InternalCrmClient): FormState {
  return {
    fullName: client.fullName, email: client.email ?? "", phone: client.phone ?? "", whatsapp: client.whatsapp ?? "", birthday: client.birthday?.slice(0, 10) ?? "",
    nationality: client.nationality ?? "", company: client.company ?? "", role: client.role ?? "", clientType: client.clientType ?? "Particulier", familySize: client.familySize?.toString() ?? "",
    importantThings: client.importantThings ?? "", requirementTransactionType: client.requirementTransactionType ?? "Location", propertyTypeNeeded: client.propertyTypeNeeded ?? "",
    urgency: client.urgency ?? "Flexible", preferredLocation: client.preferredLocation ?? "", preferredLatitude: client.preferredLatitude?.toString() ?? "", preferredLongitude: client.preferredLongitude?.toString() ?? "", preferredRadiusKm: client.preferredRadiusKm?.toString() ?? "", budgetMin: client.budgetMin?.toString() ?? "", budgetMax: client.budgetMax?.toString() ?? "", currency: client.currency,
    bedroomsNeeded: client.bedroomsNeeded?.toString() ?? "", bathroomsNeeded: client.bathroomsNeeded?.toString() ?? "", furnishedPreference: client.furnishedPreference ?? "Indifférent",
    generatorPreference: client.generatorPreference ?? "Indifférent", parkingPreference: client.parkingPreference ?? "Indifférent", leadSource: client.leadSource ?? "", priority: client.priority ?? "Tiède",
    salesStage: client.salesStage ?? "Nouveau", decisionMaker: String(client.decisionMaker), nextFollowUpAt: client.nextFollowUpAt?.slice(0, 16) ?? "", preferredContact: client.preferredContact ?? "Appel", notes: client.notes ?? "",
  };
}

function optional(value: string) {
  return value.trim() || undefined;
}

function numeric(value: string) {
  return value === "" ? undefined : Number(value);
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return <div className="grid gap-1.5"><Label>{label}{required ? " *" : ""}</Label>{children}</div>;
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="grid gap-4"><h3 className="border-b pb-2 text-sm font-semibold text-primary">{title}</h3><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div></section>;
}

function ClientForm({ open, onOpenChange, editingClient }: { open: boolean; onOpenChange: (open: boolean) => void; editingClient?: InternalCrmClient | null }) {
  const client = useQueryClient();
  const [form, setForm] = useState<FormState>(initialForm);
  const set = (field: keyof FormState, value: string) => setForm((current) => ({ ...current, [field]: value }));
  useEffect(() => {
    if (open) setForm(editingClient ? formFromClient(editingClient) : initialForm);
  }, [editingClient, open]);
  const save = useMutation({
    mutationFn: (payload: CreateInternalCrmClientPayload) => editingClient ? updateInternalCrmClient(editingClient.id, payload) : createInternalCrmClient(payload),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["internal-crm", "clients"] });
      toast.success(editingClient ? "Client modifié" : "Client ajouté au CRM");
      setForm(initialForm);
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message || "Impossible d'ajouter le client"),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.fullName.trim()) return toast.error("Le nom complet est obligatoire");
    if (!form.email.trim() && !form.phone.trim()) return toast.error("Ajoutez un email ou un numéro de téléphone");
    if (form.budgetMin && form.budgetMax && Number(form.budgetMin) > Number(form.budgetMax)) return toast.error("Le budget minimum doit être inférieur au budget maximum");
    const payload: CreateInternalCrmClientPayload = {
      fullName: form.fullName.trim(), email: optional(form.email), phone: optional(form.phone), whatsapp: optional(form.whatsapp),
      birthday: optional(form.birthday), nationality: optional(form.nationality), company: optional(form.company), role: optional(form.role),
      clientType: optional(form.clientType), familySize: numeric(form.familySize), importantThings: optional(form.importantThings),
      requirementTransactionType: optional(form.requirementTransactionType), propertyTypeNeeded: optional(form.propertyTypeNeeded),
      urgency: optional(form.urgency), preferredLocation: optional(form.preferredLocation),
      preferredLatitude: form.preferredLatitude ? Number(form.preferredLatitude) : null,
      preferredLongitude: form.preferredLongitude ? Number(form.preferredLongitude) : null,
      preferredRadiusKm: form.preferredRadiusKm ? Number(form.preferredRadiusKm) : null,
      budgetMin: numeric(form.budgetMin),
      budgetMax: numeric(form.budgetMax), currency: form.currency, bedroomsNeeded: numeric(form.bedroomsNeeded),
      bathroomsNeeded: numeric(form.bathroomsNeeded), furnishedPreference: optional(form.furnishedPreference),
      generatorPreference: optional(form.generatorPreference), parkingPreference: optional(form.parkingPreference),
      leadSource: optional(form.leadSource), priority: optional(form.priority), salesStage: optional(form.salesStage),
      decisionMaker: form.decisionMaker === "true", nextFollowUpAt: optional(form.nextFollowUpAt),
      preferredContact: optional(form.preferredContact), notes: optional(form.notes),
    };
    save.mutate(payload);
  }

  const choices = (field: keyof FormState, values: readonly CrmChoiceOption[], allowEmpty = false) => (
    <CrmChoiceSelect value={form[field]} onValueChange={(value) => set(field, value)} options={values} allowEmpty={allowEmpty} />
  );

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto">
    <DialogHeader><DialogTitle>{editingClient ? "Modifier le client" : "Ajouter un client"}</DialogTitle><DialogDescription>{editingClient ? "Modifiez les informations puis enregistrez vos changements." : "Créez une fiche client pour l'équipe interne. Les informations seront enregistrées dans la base de données."}</DialogDescription></DialogHeader>
    <form className="grid gap-7" onSubmit={submit}>
      <FormSection title="Identité et contact">
        <FormField label="Nom complet" required><Input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} /></FormField>
        <FormField label="Téléphone"><Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></FormField>
        <FormField label="Email"><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></FormField>
        <FormField label="WhatsApp"><Input type="tel" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} /></FormField>
        <FormField label="Anniversaire"><Input type="date" value={form.birthday} onChange={(e) => set("birthday", e.target.value)} /></FormField>
        <FormField label="Nationalité"><Input value={form.nationality} onChange={(e) => set("nationality", e.target.value)} /></FormField>
        <FormField label="Type de client">{choices("clientType", CRM_CLIENT_TYPES)}</FormField>
        <FormField label="Société"><Input value={form.company} onChange={(e) => set("company", e.target.value)} /></FormField>
        <FormField label="Poste"><Input value={form.role} onChange={(e) => set("role", e.target.value)} /></FormField>
        <FormField label="Taille de la famille"><Input type="number" min="0" value={form.familySize} onChange={(e) => set("familySize", e.target.value)} /></FormField>
        <div className="sm:col-span-2"><FormField label="Informations importantes"><Textarea value={form.importantThings} onChange={(e) => set("importantThings", e.target.value)} /></FormField></div>
      </FormSection>
      <FormSection title="Recherche immobilière">
        <FormField label="Transaction">{choices("requirementTransactionType", CRM_TRANSACTION_TYPES)}</FormField>
        <FormField label="Type de bien">{choices("propertyTypeNeeded", CRM_PROPERTY_TYPES, true)}</FormField>
        <FormField label="Urgence">{choices("urgency", CRM_URGENCIES)}</FormField>
        <FormField label="Localisation préférée"><div className="flex gap-2"><Input value={form.preferredLocation} onChange={(e) => setForm((current) => ({ ...current, preferredLocation: e.target.value, preferredLatitude: "", preferredLongitude: "", preferredRadiusKm: "" }))} /><PreferredLocationPicker value={{ label: form.preferredLocation, latitude: form.preferredLatitude ? Number(form.preferredLatitude) : undefined, longitude: form.preferredLongitude ? Number(form.preferredLongitude) : undefined, radiusKm: form.preferredRadiusKm ? Number(form.preferredRadiusKm) : undefined }} onChange={(location) => setForm((current) => ({ ...current, preferredLocation: location.label, preferredLatitude: location.latitude?.toString() ?? "", preferredLongitude: location.longitude?.toString() ?? "", preferredRadiusKm: location.radiusKm?.toString() ?? "" }))} /></div>{form.preferredRadiusKm ? <p className="text-xs text-muted-foreground">Rayon sélectionné : {form.preferredRadiusKm} km</p> : null}</FormField>
        <FormField label="Budget minimum"><Input type="number" min="0" value={form.budgetMin} onChange={(e) => set("budgetMin", e.target.value)} /></FormField>
        <FormField label="Budget maximum"><Input type="number" min="0" value={form.budgetMax} onChange={(e) => set("budgetMax", e.target.value)} /></FormField>
        <FormField label="Devise">{choices("currency", ["USD", "CDF"])}</FormField>
        <FormField label="Chambres"><Input type="number" min="0" value={form.bedroomsNeeded} onChange={(e) => set("bedroomsNeeded", e.target.value)} /></FormField>
        <FormField label="Salles de bain"><Input type="number" min="0" value={form.bathroomsNeeded} onChange={(e) => set("bathroomsNeeded", e.target.value)} /></FormField>
        <FormField label="Meublé">{choices("furnishedPreference", CRM_PREFERENCES)}</FormField>
        <FormField label="Groupe électrogène">{choices("generatorPreference", CRM_PREFERENCES)}</FormField>
        <FormField label="Parking">{choices("parkingPreference", CRM_PREFERENCES)}</FormField>
      </FormSection>
      <FormSection title="Suivi commercial">
        <FormField label="Source du lead">{choices("leadSource", CRM_LEAD_SOURCES, true)}</FormField>
        <FormField label="Priorité">{choices("priority", CRM_PRIORITIES)}</FormField>
        <FormField label="Étape">{choices("salesStage", CRM_SALES_STAGES)}</FormField>
        <FormField label="Décideur">{choices("decisionMaker", [{ value: "false", label: "Non" }, { value: "true", label: "Oui" }])}</FormField>
        <FormField label="Prochain suivi"><Input type="datetime-local" value={form.nextFollowUpAt} onChange={(e) => set("nextFollowUpAt", e.target.value)} /></FormField>
        <FormField label="Contact préféré">{choices("preferredContact", CRM_CONTACT_METHODS)}</FormField>
        <div className="sm:col-span-2 lg:col-span-3"><FormField label="Notes"><Textarea className="min-h-24" value={form.notes} onChange={(e) => set("notes", e.target.value)} /></FormField></div>
      </FormSection>
      <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button><Button type="submit" disabled={save.isPending}>{save.isPending && <LoaderCircle className="size-4 animate-spin" />} {editingClient ? "Enregistrer les modifications" : "Créer le client"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}

function money(value: number | string | null | undefined, currency: "USD" | "CDF") {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="rounded-lg border bg-muted/20 px-3 py-2.5"><div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 text-sm font-medium">{value || "—"}</div></div>;
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h3 className="mb-3 border-b pb-2 text-xs font-semibold uppercase tracking-wide text-primary">{title}</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div></section>;
}

function ClientDetails({ client, onClose, onEdit, onArchive, onDelete, busy }: { client: InternalCrmClient; onClose: () => void; onEdit: () => void; onArchive: () => void; onDelete: () => void; busy: boolean }) {
  const budget = client.budgetMin != null || client.budgetMax != null
    ? `${money(client.budgetMin, client.currency)} – ${money(client.budgetMax, client.currency)}`
    : "—";
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
    <div className="border-b bg-muted/30 px-6 py-5 pr-12">
      <DialogHeader><DialogTitle className="text-xl">{client.fullName}</DialogTitle><DialogDescription>{[client.clientType, client.company, client.role].filter(Boolean).join(" · ") || "Fiche client CRM"}</DialogDescription></DialogHeader>
      <div className="mt-3 flex flex-wrap gap-2">{client.priority && <StatusBadge value={client.priority} />}{client.salesStage && <StatusBadge value={client.salesStage} />}{client.urgency && <StatusBadge value={client.urgency} />}</div>
      <div className="mt-4 flex flex-wrap gap-2">{client.phone && <Button size="sm" variant="outline" asChild><a href={`tel:${client.phone}`}>Appeler</a></Button>}{client.email && <Button size="sm" variant="outline" asChild><a href={`mailto:${client.email}`}>Envoyer un email</a></Button>}{client.whatsapp && <Button size="sm" variant="outline" asChild><a href={`https://wa.me/${client.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>}</div>
      <div className="mt-4 flex flex-wrap gap-2 border-t pt-4"><Button size="sm" onClick={onEdit} disabled={busy}><Pencil /> Modifier</Button><Button size="sm" variant="outline" onClick={onArchive} disabled={busy}><Archive /> Archiver</Button><Button size="sm" variant="destructive" onClick={onDelete} disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <Trash2 />} Supprimer</Button></div>
    </div>
    <div className="grid gap-7 px-6 py-6">
      <DetailSection title="Identité et contact">
        <DetailItem label="Nom complet" value={client.fullName} /><DetailItem label="Téléphone" value={client.phone} /><DetailItem label="Email" value={client.email} />
        <DetailItem label="WhatsApp" value={client.whatsapp} /><DetailItem label="Anniversaire" value={client.birthday ? dateFr(client.birthday) : "—"} /><DetailItem label="Nationalité" value={client.nationality} />
        <DetailItem label="Type de client" value={client.clientType} /><DetailItem label="Société" value={client.company} /><DetailItem label="Poste" value={client.role} />
        <DetailItem label="Taille de la famille" value={client.familySize} /><DetailItem label="Décideur" value={client.decisionMaker ? "Oui" : "Non"} />
      </DetailSection>
      {client.importantThings && <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm"><span className="font-semibold">Informations importantes : </span>{client.importantThings}</div>}
      <DetailSection title="Recherche immobilière">
        <DetailItem label="Transaction" value={client.requirementTransactionType} /><DetailItem label="Type de bien" value={client.propertyTypeNeeded} /><DetailItem label="Budget" value={budget} />
        <DetailItem label="Localisation" value={client.preferredLocation} /><DetailItem label="Rayon recherché" value={client.preferredRadiusKm ? `${client.preferredRadiusKm} km` : null} /><DetailItem label="Chambres" value={client.bedroomsNeeded} /><DetailItem label="Salles de bain" value={client.bathroomsNeeded} />
        <DetailItem label="Meublé" value={client.furnishedPreference} /><DetailItem label="Groupe électrogène" value={client.generatorPreference} /><DetailItem label="Parking" value={client.parkingPreference} />
      </DetailSection>
      <DetailSection title="Suivi commercial">
        <DetailItem label="Source du lead" value={client.leadSource} /><DetailItem label="Priorité" value={client.priority ? <StatusBadge value={client.priority} /> : "—"} /><DetailItem label="Étape" value={client.salesStage ? <StatusBadge value={client.salesStage} /> : "—"} />
        <DetailItem label="Urgence" value={client.urgency ? <StatusBadge value={client.urgency} /> : "—"} /><DetailItem label="Contact préféré" value={client.preferredContact} /><DetailItem label="Prochain suivi" value={client.nextFollowUpAt ? dateFr(client.nextFollowUpAt) : "—"} />
        <DetailItem label="Créé le" value={dateFr(client.createdAt)} /><DetailItem label="Mis à jour" value={dateFr(client.updatedAt)} />
      </DetailSection>
      <section><h3 className="mb-3 border-b pb-2 text-xs font-semibold uppercase tracking-wide text-primary">Notes</h3><div className="min-h-20 whitespace-pre-wrap rounded-lg border bg-muted/20 px-4 py-3 text-sm">{client.notes || "Aucune note enregistrée."}</div></section>
    </div>
  </DialogContent></Dialog>;
}

function ClientsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<InternalCrmClient | null>(null);
  const [selectedClient, setSelectedClient] = useState<InternalCrmClient | null>(null);
  const clients = useQuery({ queryKey: ["internal-crm", "clients"], queryFn: () => getInternalCrmClients() });
  const rows = clients.data?.items ?? [];
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: ({ id, mode }: { id: string; mode: "archive" | "delete" }) => mode === "archive" ? archiveInternalCrmClient(id) : deleteInternalCrmClient(id),
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({ queryKey: ["internal-crm", "clients"] });
      setSelectedClient(null);
      toast.success(variables.mode === "archive" ? "Client archivé" : "Client supprimé définitivement");
    },
    onError: (error: Error) => toast.error(error.message || "Action impossible"),
  });
  const confirmArchive = () => {
    if (selectedClient && window.confirm(`Archiver ${selectedClient.fullName} ? Il ne sera plus affiché dans la liste active.`)) remove.mutate({ id: selectedClient.id, mode: "archive" });
  };
  const confirmDelete = () => {
    if (selectedClient && window.confirm(`Supprimer définitivement ${selectedClient.fullName} ? Cette action est irréversible.`)) remove.mutate({ id: selectedClient.id, mode: "delete" });
  };
  return <Page>
    <Card titre={`${clients.data?.total ?? 0} clients & prospects`} sousTitre="Cliquez sur un client pour ouvrir sa fiche détaillée" action={<Btn variant="primary" onClick={() => setFormOpen(true)}><Plus className="size-3.5" /> Nouveau client</Btn>}>
      {clients.isLoading ? <div className="grid min-h-48 place-items-center"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div> : clients.isError ? <div className="px-4 py-8 text-center text-sm text-destructive">Impossible de charger les clients.</div> : rows.length === 0 ? <div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucun client enregistré. Cliquez sur « Nouveau client » pour créer la première fiche.</div> : <Table><thead><tr><Th>Nom</Th><Th>Société</Th><Th>Téléphone</Th><Th>Budget</Th><Th>Recherche</Th><Th>Priorité</Th><Th>Statut</Th><Th>Prochain suivi</Th><Th>Mis à jour</Th></tr></thead><tbody>{rows.map((contact) => <Tr key={contact.id} className="cursor-pointer" tabIndex={0} onClick={() => setSelectedClient(contact)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedClient(contact); }}><Td><div className="font-semibold text-primary hover:underline">{contact.fullName}</div><div className="text-[11px] text-muted-foreground">{contact.clientType ?? "Client"}</div></Td><Td className="text-muted-foreground">{contact.company ?? "—"}</Td><Td className="num whitespace-nowrap">{contact.phone ?? contact.email ?? "—"}</Td><Td className="num whitespace-nowrap">{contact.budgetMin != null || contact.budgetMax != null ? `${money(contact.budgetMin, contact.currency)} – ${money(contact.budgetMax, contact.currency)}` : "—"}</Td><Td className="max-w-52 truncate text-muted-foreground">{[contact.propertyTypeNeeded, contact.preferredLocation].filter(Boolean).join(" · ") || "—"}</Td><Td>{contact.priority ? <StatusBadge value={contact.priority} /> : "—"}</Td><Td>{contact.salesStage ? <StatusBadge value={contact.salesStage} /> : "—"}</Td><Td className="num whitespace-nowrap">{contact.nextFollowUpAt ? dateFr(contact.nextFollowUpAt) : "—"}</Td><Td className="num whitespace-nowrap text-muted-foreground">{dateFr(contact.updatedAt)}</Td></Tr>)}</tbody></Table>}
    </Card>
    <ClientForm open={formOpen} editingClient={editingClient} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingClient(null); }} />
    {selectedClient && <ClientDetails client={selectedClient} busy={remove.isPending} onClose={() => setSelectedClient(null)} onEdit={() => { setEditingClient(selectedClient); setSelectedClient(null); setFormOpen(true); }} onArchive={confirmArchive} onDelete={confirmDelete} />}
  </Page>;
}
