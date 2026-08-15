import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ImageUp, MapPin, Phone, Mail, Globe, Plus, Trash2, X, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pill, SectionCard } from "@/features/agency/components/ui";
import { createAgencyLocation, deleteAgencyLocation, getAgencyLocations, getMyAgency, updateAgencyLocation, updateMyAgency, type AgencyLocation } from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/profil")({ component: ProfilPage });
type EditableLocation = Pick<AgencyLocation, "id" | "label" | "address"> & { phone: string };
const ensureUrl = (value: string) => value && !/^https?:\/\//i.test(value) ? `https://${value}` : value;

function ProfilPage() {
  const queryClient = useQueryClient();
  const agencyQuery = useQuery({ queryKey: ["agency", "profile"], queryFn: getMyAgency });
  const locationsQuery = useQuery({ queryKey: ["agency", "locations"], queryFn: getAgencyLocations });
  const [name, setName] = useState(""); const [description, setDescription] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState(""); const [website, setWebsite] = useState(""); const [logoUrl, setLogoUrl] = useState(""); const [zones, setZones] = useState<string[]>([]); const [newZone, setNewZone] = useState(""); const [locations, setLocations] = useState<EditableLocation[]>([]); const [saving, setSaving] = useState(false); const [initialized, setInitialized] = useState(false);

  const reset = () => {
    if (!agencyQuery.data || !locationsQuery.data) return;
    setName(agencyQuery.data.name); setDescription(agencyQuery.data.description ?? ""); setPhone(agencyQuery.data.publicPhone ?? ""); setEmail(agencyQuery.data.publicEmail ?? ""); setWebsite(agencyQuery.data.websiteUrl ?? ""); setLogoUrl(agencyQuery.data.logoUrl ?? ""); setZones(agencyQuery.data.zones ?? []); setLocations(locationsQuery.data.map((item) => ({ id: item.id, label: item.label, address: item.address, phone: item.phone ?? "" }))); setInitialized(true);
  };
  useEffect(reset, [agencyQuery.data, locationsQuery.data]);

  const addZone = () => { const value = newZone.trim(); if (value && !zones.includes(value)) setZones([...zones, value]); setNewZone(""); };
  const save = async () => {
    if (!name.trim() || description.trim().length < 10) { toast.error("Le nom et une description d'au moins 10 caractères sont requis"); return; }
    if (locations.some((item) => !item.label.trim() || !item.address.trim())) { toast.error("Chaque implantation doit avoir un libellé et une adresse"); return; }
    setSaving(true);
    try {
      const originalIds = new Set((locationsQuery.data ?? []).map((item) => item.id));
      const currentIds = new Set(locations.filter((item) => originalIds.has(item.id)).map((item) => item.id));
      await updateMyAgency({ name: name.trim(), description: description.trim(), publicPhone: phone.trim() || null, publicEmail: email.trim() || null, websiteUrl: website.trim() ? ensureUrl(website.trim()) : null, logoUrl: logoUrl.trim() ? ensureUrl(logoUrl.trim()) : null, zones });
      await Promise.all([
        ...locations.map((item) => originalIds.has(item.id) ? updateAgencyLocation(item.id, { label: item.label.trim(), address: item.address.trim(), phone: item.phone.trim() || undefined }) : createAgencyLocation({ label: item.label.trim(), address: item.address.trim(), phone: item.phone.trim() || undefined })),
        ...(locationsQuery.data ?? []).filter((item) => !currentIds.has(item.id)).map((item) => deleteAgencyLocation(item.id)),
      ]);
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["agency", "profile"] }), queryClient.invalidateQueries({ queryKey: ["agency", "locations"] }), queryClient.invalidateQueries({ queryKey: ["agency", "context"] })]);
      toast.success("Profil de l'agence enregistré");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Impossible d'enregistrer le profil"); } finally { setSaving(false); }
  };

  if (agencyQuery.isLoading || locationsQuery.isLoading || !initialized) return <div className="p-6 text-sm text-muted-foreground">Chargement du profil agence…</div>;
  if (agencyQuery.error || locationsQuery.error || !agencyQuery.data) return <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">Impossible de charger le profil de l'agence.</div>;
  const initials = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 3).toUpperCase() || "AR";

  return <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
    <div className="space-y-4">
      <SectionCard titre="Identité de l'agence" description="Ces informations apparaissent sur votre fiche publique."><div className="space-y-4"><div className="flex items-center gap-4">{logoUrl ? <img src={ensureUrl(logoUrl)} alt="Logo de l'agence" className="size-20 rounded-xl border object-cover" /> : <div className="flex size-20 items-center justify-center rounded-xl border-2 border-dashed bg-muted/40 font-display text-lg font-extrabold text-muted-foreground">{initials}</div>}<div className="min-w-0 flex-1 space-y-1.5"><Label htmlFor="logo"><ImageUp className="mr-1 inline size-4" /> URL du logo</Label><Input id="logo" type="url" value={logoUrl} onChange={(event) => setLogoUrl(event.target.value)} placeholder="https://…/logo.png" /></div></div><div className="grid gap-1.5"><Label htmlFor="name">Nom commercial</Label><Input id="name" value={name} onChange={(event) => setName(event.target.value)} /></div><div className="grid gap-1.5"><Label htmlFor="description">Description de l'agence</Label><Textarea id="description" rows={5} maxLength={800} value={description} onChange={(event) => setDescription(event.target.value)} /><p className="text-xs text-muted-foreground">{description.length} / 800 caractères</p></div></div></SectionCard>
      <SectionCard titre="Agences physiques" description="Les implantations affichées sur la fiche publique." action={<Button variant="outline" size="sm" onClick={() => setLocations([...locations, { id: `new-${Date.now()}`, label: "", address: "", phone: "" }])}><Plus className="size-4" /> Ajouter une adresse</Button>}><div className="space-y-3">{locations.map((location) => <div key={location.id} className="grid gap-2 rounded-xl border bg-muted/20 p-3 md:grid-cols-[1fr_1.6fr_1fr_auto]"><Input placeholder="Libellé" value={location.label} onChange={(event) => setLocations(locations.map((item) => item.id === location.id ? { ...item, label: event.target.value } : item))} /><Input placeholder="Adresse complète" value={location.address} onChange={(event) => setLocations(locations.map((item) => item.id === location.id ? { ...item, address: event.target.value } : item))} /><Input placeholder="Téléphone" value={location.phone} onChange={(event) => setLocations(locations.map((item) => item.id === location.id ? { ...item, phone: event.target.value } : item))} /><Button variant="ghost" size="icon" onClick={() => setLocations(locations.filter((item) => item.id !== location.id))} aria-label="Supprimer l'adresse"><Trash2 className="size-4 text-destructive" /></Button></div>)}</div></SectionCard>
      <SectionCard titre="Zones géographiques couvertes" description="Utilisées pour proposer l'agence aux acheteurs du secteur."><div className="flex flex-wrap gap-2">{zones.map((zone) => <span key={zone} className="inline-flex items-center gap-1.5 rounded-lg border bg-accent px-2.5 py-1 text-sm font-medium text-accent-foreground">{zone}<button onClick={() => setZones(zones.filter((item) => item !== zone))} aria-label={`Retirer ${zone}`}><X className="size-3.5" /></button></span>)}</div><div className="mt-3 flex gap-2"><Input placeholder="Ajouter une commune…" value={newZone} onChange={(event) => setNewZone(event.target.value)} onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), addZone())} className="max-w-xs" /><Button variant="outline" onClick={addZone}>Ajouter</Button></div></SectionCard>
      <SectionCard titre="Coordonnées publiques" description="Visibles par les internautes sur votre fiche."><div className="grid gap-3 md:grid-cols-3"><div className="grid gap-1.5"><Label htmlFor="phone">Téléphone</Label><Input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} /></div><div className="grid gap-1.5"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></div><div className="grid gap-1.5"><Label htmlFor="website">Site web</Label><Input id="website" value={website} onChange={(event) => setWebsite(event.target.value)} /></div></div><div className="mt-4 flex justify-end gap-2"><Button variant="outline" disabled={saving} onClick={reset}>Annuler</Button><Button disabled={saving} onClick={() => void save()}>{saving ? "Enregistrement…" : "Enregistrer les modifications"}</Button></div></SectionCard>
    </div>
    <div className="lg:sticky lg:top-32 lg:self-start"><SectionCard titre="Aperçu de la carte publique" description="Tel qu'affiché dans l'annuaire Agence Rose"><article className="rounded-xl border bg-card p-4 shadow-lift"><div className="flex items-start gap-3">{logoUrl ? <img src={ensureUrl(logoUrl)} alt="" className="size-14 rounded-lg border object-cover" /> : <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-primary font-display text-sm font-extrabold text-primary-foreground">{initials}</div>}<div className="min-w-0"><div className="flex items-center gap-1.5"><h3 className="truncate font-display text-base font-bold">{name}</h3>{agencyQuery.data.verificationStatus === "VERIFIED" && <BadgeCheck className="size-4 text-success" />}</div><div className="mt-1 flex flex-wrap gap-1"><Pill tone="gold">Partenaire vérifié</Pill></div></div></div><p className="mt-3 line-clamp-4 text-sm text-muted-foreground">{description}</p><div className="mt-3 flex flex-wrap gap-1.5">{zones.slice(0, 5).map((zone) => <span key={zone} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{zone}</span>)}</div><div className="mt-3 space-y-1.5 border-t pt-3 text-sm">{locations.map((location) => <p key={location.id} className="flex items-start gap-2 text-muted-foreground"><MapPin className="mt-0.5 size-3.5 shrink-0" />{location.address || "Adresse à compléter"}</p>)}{phone && <p className="flex items-center gap-2 text-muted-foreground"><Phone className="size-3.5" /> {phone}</p>}{email && <p className="flex items-center gap-2 text-muted-foreground"><Mail className="size-3.5" /> {email}</p>}{website && <p className="flex items-center gap-2 text-muted-foreground"><Globe className="size-3.5" /> {website}</p>}</div></article></SectionCard></div>
  </div>;
}
