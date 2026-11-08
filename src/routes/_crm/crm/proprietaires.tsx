import { type FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Btn, Card, Kpi, Page, Table, Td, Th } from "@/components/crm/blocks";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createInternalCrmOwner, getAvailableOwnerProperties, getInternalCrmOwners, type CreateInternalCrmOwnerPayload, type InternalCrmOwner } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/proprietaires")({
  head: () => ({ meta: [{ title: "Proprietaires - Agence Rose CRM" }] }),
  component: OwnersPage,
});

function money(value: number | string, currency: "USD" | "CDF") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(value));
}

function propertyStatus(status: string) {
  return ({ PUBLISHED: "Publiee", PENDING_VERIFICATION: "En validation", CORRECTION_REQUESTED: "Correction demandee", REJECTED: "Rejetee", DRAFT: "Brouillon" } as Record<string, string>)[status] ?? status;
}

function OwnerForm({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const cache = useQueryClient();
  const [form, setForm] = useState<CreateInternalCrmOwnerPayload>({ firstName: "", lastName: "", email: "", phone: "", password: "", propertyIds: [] });
  const properties = useQuery({ queryKey: ["internal-crm", "owners", "available-properties"], queryFn: getAvailableOwnerProperties, enabled: open });
  const save = useMutation({
    mutationFn: createInternalCrmOwner,
    onSuccess: async () => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["internal-crm", "owners"] }),
        cache.invalidateQueries({ queryKey: ["internal-crm", "owners", "available-properties"] }),
      ]);
      toast.success("Proprietaire ajoute au site et au CRM");
      setForm({ firstName: "", lastName: "", email: "", phone: "", password: "", propertyIds: [] });
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message || "Impossible d'ajouter le proprietaire"),
  });
  const set = (key: keyof CreateInternalCrmOwnerPayload, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return toast.error("Le prenom et le nom sont obligatoires");
    if (!form.email?.trim() && !form.phone?.trim()) return toast.error("Ajoutez un email ou un telephone");
    if (!form.propertyIds.length) return toast.error("Selectionnez au moins un bien pour ce proprietaire");
    if (form.password.length < 8 || !/[A-Z]/.test(form.password) || !/\d/.test(form.password)) return toast.error("Le mot de passe doit contenir 8 caracteres, une majuscule et un chiffre");
    save.mutate({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email?.trim() || undefined, phone: form.phone?.trim() || undefined });
  };
  const toggleProperty = (id: string) => setForm((current) => ({ ...current, propertyIds: current.propertyIds.includes(id) ? current.propertyIds.filter((propertyId) => propertyId !== id) : [...current.propertyIds, id] }));
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>Nouveau proprietaire</DialogTitle><DialogDescription>Cette action cree son compte sur le site et sa fiche proprietaire dans le CRM.</DialogDescription></DialogHeader><form className="grid gap-4" onSubmit={submit}><div className="grid gap-4 sm:grid-cols-2"><div className="grid gap-1.5"><Label>Prenom *</Label><Input value={form.firstName} onChange={(event) => set("firstName", event.target.value)} /></div><div className="grid gap-1.5"><Label>Nom *</Label><Input value={form.lastName} onChange={(event) => set("lastName", event.target.value)} /></div></div><div className="grid gap-1.5"><Label>Email</Label><Input type="email" value={form.email} onChange={(event) => set("email", event.target.value)} /></div><div className="grid gap-1.5"><Label>Telephone</Label><Input type="tel" value={form.phone} onChange={(event) => set("phone", event.target.value)} /></div><div className="grid gap-1.5"><Label>Mot de passe *</Label><Input type="password" value={form.password} onChange={(event) => set("password", event.target.value)} /></div><div className="grid gap-2"><div><Label>Biens a affecter *</Label><p className="text-xs text-muted-foreground">Selectionnez au moins un bien actuellement sans proprietaire.</p></div>{properties.isLoading ? <div className="py-4 text-sm text-muted-foreground">Chargement des biens disponibles...</div> : properties.data?.items.length ? <div className="max-h-56 space-y-2 overflow-y-auto rounded-md border p-2">{properties.data.items.map((property) => <label key={property.id} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-muted"><input type="checkbox" checked={form.propertyIds.includes(property.id)} onChange={() => toggleProperty(property.id)} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{property.title}</span><span className="block truncate text-xs text-muted-foreground">{property.reference} - {[property.commune, property.city].filter(Boolean).join(", ") || "Localisation non renseignee"}</span></span><span className="num text-xs font-medium">{money(property.price, property.currency)}</span></label>)}</div> : <div className="rounded-md border border-warning/40 bg-warning/10 px-3 py-3 text-sm text-warning-foreground">Aucun bien sans proprietaire n'est disponible.</div>}<p className="text-xs text-muted-foreground">{form.propertyIds.length} bien(s) selectionne(s)</p></div><DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button><Button type="submit" disabled={save.isPending || !properties.data?.items.length}>{save.isPending && <LoaderCircle className="size-4 animate-spin" />} Creer le proprietaire</Button></DialogFooter></form></DialogContent></Dialog>;
}

function OwnerGroup({ owner }: { owner: InternalCrmOwner }) {
  const name = `${owner.user.firstName} ${owner.user.lastName}`;
  return <Card titre={name} sousTitre={[owner.user.phone, owner.user.email].filter(Boolean).join(" - ") || "Aucun contact renseigne"} action={<span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{owner.properties.length} annonce{owner.properties.length > 1 ? "s" : ""}</span>}>
    <div className="flex flex-wrap gap-x-5 gap-y-1 border-b px-4 py-2 text-xs text-muted-foreground"><span>Compte: {owner.user.status}</span><span>Verification: {owner.verificationStatus}</span></div>
    {owner.properties.length ? <Table><thead><tr><Th>Annonce</Th><Th>Localisation</Th><Th>Transaction</Th><Th>Prix</Th><Th>Statut</Th></tr></thead><tbody>{owner.properties.map((property) => <tr key={property.id}><Td><div className="flex items-center gap-2"><img src={property.media[0]?.url ?? "/favicon.svg"} alt="" className="size-9 rounded border object-cover" /><div><div className="font-semibold">{property.title}</div><div className="text-[11px] text-muted-foreground">{property.reference} - {property.type}</div></div></div></Td><Td className="text-muted-foreground">{[property.commune, property.city, property.province].filter(Boolean).join(", ") || "Non renseignee"}</Td><Td>{property.transactionType}</Td><Td className="num whitespace-nowrap font-medium">{money(property.price, property.currency)}</Td><Td><span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">{propertyStatus(property.status)}</span></Td></tr>)}</tbody></Table> : <div className="px-4 py-7 text-sm text-muted-foreground">Aucune annonce rattachee a ce proprietaire.</div>}
  </Card>;
}

function OwnersPage() {
  const [formOpen, setFormOpen] = useState(false);
  const owners = useQuery({ queryKey: ["internal-crm", "owners"], queryFn: getInternalCrmOwners });
  const rows = owners.data?.items ?? [];
  const totalProperties = rows.reduce((total, owner) => total + owner.properties.length, 0);
  return <Page><div className="grid gap-3 sm:grid-cols-3"><Kpi label="Proprietaires du site" value={String(owners.data?.total ?? 0)} /><Kpi label="Avec annonces" value={String(rows.filter((owner) => owner.properties.length > 0).length)} tone="vert" /><Kpi label="Annonces rattachees" value={String(totalProperties)} tone="or" /></div><div className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><div><h1 className="text-base font-semibold">Proprietaires et leurs annonces</h1><p className="text-xs text-muted-foreground">Tous les proprietaires inscrits sur le site, groupes avec leurs biens.</p></div><div className="flex gap-2"><Btn variant="outline" onClick={() => owners.refetch()} disabled={owners.isFetching}><RefreshCw className={owners.isFetching ? "size-3.5 animate-spin" : "size-3.5"} /> Actualiser</Btn><Btn variant="primary" onClick={() => setFormOpen(true)}><Plus className="size-3.5" /> Nouveau proprietaire</Btn></div></div>{owners.isLoading ? <div className="grid min-h-48 place-items-center"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div> : owners.isError ? <Card><div className="px-4 py-10 text-center text-sm text-destructive">Impossible de charger les proprietaires.</div></Card> : rows.length ? rows.map((owner) => <OwnerGroup key={owner.id} owner={owner} />) : <Card><div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucun proprietaire inscrit. Ajoutez le premier proprietaire.</div></Card>}</div><OwnerForm open={formOpen} onOpenChange={setFormOpen} /></Page>;
}
