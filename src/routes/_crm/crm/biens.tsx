import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Archive,
  Bath,
  BedDouble,
  Building2,
  Edit3,
  LoaderCircle,
  MapPin,
  Ruler,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  archiveCrmProperty,
  deleteCrmProperty,
  searchProperties,
  updateCrmProperty,
  type Property,
  type PropertyDraftPayload,
} from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/biens")({
  head: () => ({ meta: [{ title: "Tous les biens — Agence Rose CRM" }] }),
  component: PropertiesPage,
});
type Filter = "all" | "sale" | "rental";
const transactionLabel: Record<Property["transaction"], string> = {
  vente: "Vente",
  location: "Location",
  Neuf: "Programme neuf",
  Commercial: "Commercial",
};
const price = (property: Property) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price);

function Info({ icon, label, value }: { icon?: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/20 px-3 py-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-muted-foreground">
        {icon && <span className="[&_svg]:size-3.5">{icon}</span>}
        {label}
      </div>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}
function Detail({ property, onClose }: { property: Property; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
        {property.images[0] && (
          <div className="aspect-[16/7] overflow-hidden bg-muted">
            <img src={property.images[0]} alt={property.title} className="size-full object-cover" />
          </div>
        )}
        <div className="grid gap-6 px-6 pb-6">
          <DialogHeader>
            <DialogTitle className="text-xl">{property.title}</DialogTitle>
            <DialogDescription>
              {property.reference} · {property.type} · {transactionLabel[property.transaction]}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-2xl font-bold text-primary">
              {price(property)}
              {property.transaction === "location" && (
                <span className="text-sm font-normal text-muted-foreground"> / mois</span>
              )}
            </div>
            <div className="rounded-md border bg-success/10 px-2 py-1 text-xs font-semibold text-success">
              Publiée
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Info
              icon={<MapPin />}
              label="Localisation"
              value={[property.district, property.city].filter(Boolean).join(", ")}
            />
            <Info icon={<BedDouble />} label="Chambres" value={String(property.bedrooms || "—")} />
            <Info
              icon={<Bath />}
              label="Salles de bain"
              value={String(property.bathrooms || "—")}
            />
            <Info
              icon={<Ruler />}
              label="Surface"
              value={property.surface ? `${property.surface} m²` : "—"}
            />
          </div>
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase text-primary">Adresse</h3>
            <p className="rounded-lg border bg-muted/20 px-4 py-3 text-sm">{property.address}</p>
          </section>
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase text-primary">Description</h3>
            <p className="whitespace-pre-wrap rounded-lg border bg-muted/20 px-4 py-3 text-sm leading-6">
              {property.description}
            </p>
          </section>
          {property.amenities.length > 0 && (
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase text-primary">Équipements</h3>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((item) => (
                  <span key={item} className="rounded-md border bg-muted/30 px-2 py-1 text-xs">
                    {item}
                  </span>
                ))}
              </div>
            </section>
          )}
          <section className="grid gap-3 sm:grid-cols-2">
            <Info
              icon={<Building2 />}
              label="Publié par"
              value={property.agency?.name ?? property.agent?.name ?? "Propriétaire particulier"}
            />
            <Info label="Date de publication" value={dateFr(property.publishedAt)} />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EditPropertyDialogLegacy({
  property,
  onClose,
  onSaved,
}: {
  property: Property;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(property.title);
  const [description, setDescription] = useState(property.description);
  const [priceValue, setPriceValue] = useState(String(property.price));
  const [city, setCity] = useState(property.city);
  const [commune, setCommune] = useState(property.district);
  const [surface, setSurface] = useState(String(property.surface || ""));
  const mutation = useMutation({
    mutationFn: () =>
      updateCrmProperty(property.id, {
        title: title.trim(),
        description: description.trim(),
        price: Number(priceValue),
        city: city.trim() || "",
        commune: commune.trim() || "",
        surfaceArea: surface ? Number(surface) : 1,
      }),
    onSuccess: () => {
      toast.success("Bien modifié");
      onSaved();
    },
    onError: (error: Error) => toast.error(error.message || "Modification impossible"),
  });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le bien</DialogTitle>
          <DialogDescription>{property.reference}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium">Titre</span>
            <Input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Prix</span>
            <Input
              type="number"
              min="1"
              value={priceValue}
              onChange={(event) => setPriceValue(event.target.value)}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Surface (m²)</span>
            <Input
              type="number"
              min="1"
              value={surface}
              onChange={(event) => setSurface(event.target.value)}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Ville</span>
            <Input value={city} onChange={(event) => setCity(event.target.value)} />
          </label>
          <label className="grid gap-1.5">
            <span className="text-sm font-medium">Commune / quartier</span>
            <Input value={commune} onChange={(event) => setCommune(event.target.value)} />
          </label>
          <label className="grid gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium">Description</span>
            <Textarea
              rows={7}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button
            disabled={mutation.isPending || !title.trim() || !priceValue || Number(priceValue) <= 0}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <LoaderCircle className="size-4 animate-spin" />} Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditPropertyDialog({
  property,
  onClose,
  onSaved,
}: {
  property: Property;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toLocalDate = (value?: string | null) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  };
  const [form, setForm] = useState(() => ({
    title: property.title,
    description: property.description === "Description indisponible" ? "" : property.description,
    type: property.propertyTypeValue ?? "OTHER",
    transactionType: property.transactionTypeValue ?? (property.transaction === "location" ? "RENTAL_LONG" : "SALE"),
    price: String(property.price || ""), currency: property.currency, pricePeriod: property.pricePeriod ?? "",
    negotiable: Boolean(property.negotiable), virtualTour: Boolean(property.virtualTour), availableImmediately: Boolean(property.availableImmediately), hidePrice: Boolean(property.hidePrice),
    energyClass: property.energy ?? "", gesClass: property.gesClass ?? "", surfaceArea: property.surface ? String(property.surface) : "", landArea: property.landArea ? String(property.landArea) : "",
    bedrooms: property.bedrooms ? String(property.bedrooms) : "", bathrooms: property.bathrooms ? String(property.bathrooms) : "", yearBuilt: property.yearBuilt ? String(property.yearBuilt) : "", condition: property.condition ?? "", amenities: property.amenities.join(", "),
    province: property.province ?? "", city: property.city === "Ville inconnue" ? "" : property.city, commune: property.commune ?? property.district, neighborhood: property.neighborhood ?? "", avenue: property.avenue ?? "", landmark: property.landmark ?? "",
    latitude: property.lat ? String(property.lat) : "", longitude: property.lng ? String(property.lng) : "", exactLocationConsent: property.exactLocationConsent !== false,
    agencyId: property.agencyId === "unknown" ? "" : property.agencyId, agentId: property.agentId ?? "", lotId: property.lotId ?? "", qualityScore: property.qualityScore == null ? "" : String(property.qualityScore), duplicateOfId: property.duplicateOfId ?? "", publishedAt: toLocalDate(property.publishedAt), withdrawnAt: toLocalDate(property.withdrawnAt), withdrawalReason: property.withdrawalReason ?? "",
  }));
  const set = (key: keyof typeof form, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));
  const text = (value: string) => value.trim() || undefined;
  const number = (value: string) => value.trim() ? Number(value) : undefined;
  const mutation = useMutation({
    mutationFn: () => updateCrmProperty(property.id, {
      title: form.title.trim(), description: text(form.description), type: form.type as PropertyDraftPayload["type"], transactionType: form.transactionType as PropertyDraftPayload["transactionType"], price: Number(form.price), currency: form.currency, pricePeriod: text(form.pricePeriod), negotiable: form.negotiable, virtualTour: form.virtualTour, availableImmediately: form.availableImmediately, hidePrice: form.hidePrice, energyClass: form.energyClass ? form.energyClass as PropertyDraftPayload["energyClass"] : null, gesClass: form.gesClass ? form.gesClass as PropertyDraftPayload["gesClass"] : null, surfaceArea: number(form.surfaceArea), landArea: number(form.landArea), bedrooms: number(form.bedrooms), bathrooms: number(form.bathrooms), yearBuilt: number(form.yearBuilt), condition: text(form.condition), amenities: form.amenities.split(",").map((item) => item.trim()).filter(Boolean), province: text(form.province), city: text(form.city), commune: text(form.commune), neighborhood: text(form.neighborhood), avenue: text(form.avenue), landmark: text(form.landmark), latitude: number(form.latitude), longitude: number(form.longitude), exactLocationConsent: form.exactLocationConsent, agencyId: text(form.agencyId), agentId: text(form.agentId), lotId: text(form.lotId), qualityScore: number(form.qualityScore), duplicateOfId: text(form.duplicateOfId), publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined, withdrawnAt: form.withdrawnAt ? new Date(form.withdrawnAt).toISOString() : undefined, withdrawalReason: text(form.withdrawalReason),
    }),
    onSuccess: () => { toast.success("Bien modifié"); onSaved(); },
    onError: (error: Error) => toast.error(error.message || "Modification impossible"),
  });
  const locations = [["province", "Province"], ["city", "Ville"], ["commune", "Commune"], ["neighborhood", "Quartier"], ["avenue", "Avenue"], ["landmark", "Point de repère"]] as const;
  const assignments = [["agencyId", "ID agence"], ["agentId", "ID agent"], ["lotId", "ID lot"], ["duplicateOfId", "Doublon de l'ID"]] as const;
  return <Dialog open onOpenChange={(open) => !open && onClose()}><DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto"><DialogHeader><DialogTitle>Modifier le bien</DialogTitle><DialogDescription>Référence {property.reference}. Tous les champs modifiables sont disponibles.</DialogDescription></DialogHeader><div className="grid gap-5">
    <section className="grid gap-4 sm:grid-cols-2"><h3 className="sm:col-span-2 text-sm font-semibold text-primary">Bien et transaction</h3><label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-medium">Titre</span><Input value={form.title} onChange={(event) => set("title", event.target.value)} /></label><label className="grid gap-1.5"><span className="text-sm font-medium">Type</span><select className="h-10 rounded-md border bg-background px-3 text-sm" value={form.type} onChange={(event) => set("type", event.target.value)}>{[["APARTMENT", "Appartement"], ["HOUSE", "Maison"], ["VILLA", "Villa"], ["LAND", "Terrain"], ["OFFICE", "Bureau"], ["COMMERCIAL", "Local commercial"], ["LOT", "Lot"], ["OTHER", "Autre"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="grid gap-1.5"><span className="text-sm font-medium">Transaction</span><select className="h-10 rounded-md border bg-background px-3 text-sm" value={form.transactionType} onChange={(event) => set("transactionType", event.target.value)}>{[["SALE", "Vente"], ["RENTAL_LONG", "Location longue durée"], ["RENTAL_SHORT", "Location courte durée"], ["NEW_DEVELOPMENT", "Programme neuf"], ["COMMERCIAL", "Commercial"], ["INVESTMENT", "Investissement"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="grid gap-1.5"><span className="text-sm font-medium">Prix</span><Input type="number" min="0" value={form.price} onChange={(event) => set("price", event.target.value)} /></label><label className="grid gap-1.5"><span className="text-sm font-medium">Devise</span><select className="h-10 rounded-md border bg-background px-3 text-sm" value={form.currency} onChange={(event) => set("currency", event.target.value)}><option value="USD">USD</option><option value="CDF">CDF</option></select></label><label className="grid gap-1.5"><span className="text-sm font-medium">Période de prix</span><Input value={form.pricePeriod} onChange={(event) => set("pricePeriod", event.target.value)} /></label></section>
    <section className="grid gap-4 sm:grid-cols-2"><h3 className="sm:col-span-2 text-sm font-semibold text-primary">Caractéristiques</h3>{([["surfaceArea", "Surface (m²)"], ["landArea", "Terrain (m²)"], ["bedrooms", "Chambres"], ["bathrooms", "Salles de bain"], ["yearBuilt", "Année de construction"], ["condition", "État"]] as const).map(([key, label]) => <label key={key} className="grid gap-1.5"><span className="text-sm font-medium">{label}</span><Input type={key === "condition" ? "text" : "number"} min="0" value={form[key]} onChange={(event) => set(key, event.target.value)} /></label>)}<label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-medium">Équipements (séparés par des virgules)</span><Input value={form.amenities} onChange={(event) => set("amenities", event.target.value)} /></label></section>
    <section className="grid gap-4 sm:grid-cols-2"><h3 className="sm:col-span-2 text-sm font-semibold text-primary">Options et énergie</h3>{([["negotiable", "Prix négociable"], ["virtualTour", "Visite virtuelle"], ["availableImmediately", "Disponible immédiatement"], ["hidePrice", "Masquer le prix"]] as const).map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form[key]} onChange={(event) => set(key, event.target.checked)} />{label}</label>)}{([["energyClass", "Classe énergie"], ["gesClass", "Classe GES"]] as const).map(([key, label]) => <label key={key} className="grid gap-1.5"><span className="text-sm font-medium">{label}</span><select className="h-10 rounded-md border bg-background px-3 text-sm" value={form[key]} onChange={(event) => set(key, event.target.value)}><option value="">Non renseignée</option>{["A", "B", "C", "D", "E", "F", "G"].map((value) => <option key={value}>{value}</option>)}</select></label>)}</section>
    <section className="grid gap-4 sm:grid-cols-2"><h3 className="sm:col-span-2 text-sm font-semibold text-primary">Localisation</h3>{locations.map(([key, label]) => <label key={key} className="grid gap-1.5"><span className="text-sm font-medium">{label}</span><Input value={form[key]} onChange={(event) => set(key, event.target.value)} /></label>)}<label className="grid gap-1.5"><span className="text-sm font-medium">Latitude</span><Input type="number" step="any" value={form.latitude} onChange={(event) => set("latitude", event.target.value)} /></label><label className="grid gap-1.5"><span className="text-sm font-medium">Longitude</span><Input type="number" step="any" value={form.longitude} onChange={(event) => set("longitude", event.target.value)} /></label><label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={form.exactLocationConsent} onChange={(event) => set("exactLocationConsent", event.target.checked)} />Afficher la localisation exacte</label></section>
    <section className="grid gap-4 sm:grid-cols-2"><h3 className="sm:col-span-2 text-sm font-semibold text-primary">Description et gestion</h3><label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-medium">Description</span><Textarea rows={7} value={form.description} onChange={(event) => set("description", event.target.value)} /></label>{assignments.map(([key, label]) => <label key={key} className="grid gap-1.5"><span className="text-sm font-medium">{label}</span><Input value={form[key]} onChange={(event) => set(key, event.target.value)} /></label>)}<label className="grid gap-1.5"><span className="text-sm font-medium">Score qualité (0-100)</span><Input type="number" min="0" max="100" value={form.qualityScore} onChange={(event) => set("qualityScore", event.target.value)} /></label><label className="grid gap-1.5 sm:col-span-2"><span className="text-sm font-medium">Motif de retrait</span><Input value={form.withdrawalReason} onChange={(event) => set("withdrawalReason", event.target.value)} /></label></section>
    <section className="grid gap-4 sm:grid-cols-2"><h3 className="sm:col-span-2 text-sm font-semibold text-primary">Dates de publication</h3><label className="grid gap-1.5"><span className="text-sm font-medium">Publié le</span><Input type="datetime-local" value={form.publishedAt} onChange={(event) => set("publishedAt", event.target.value)} /></label><label className="grid gap-1.5"><span className="text-sm font-medium">Retiré le</span><Input type="datetime-local" value={form.withdrawnAt} onChange={(event) => set("withdrawnAt", event.target.value)} /></label></section>
  </div><DialogFooter><Button variant="outline" onClick={onClose}>Annuler</Button><Button disabled={mutation.isPending || !form.title.trim() || !form.price || Number(form.price) <= 0} onClick={() => mutation.mutate()}>{mutation.isPending && <LoaderCircle className="size-4 animate-spin" />} Enregistrer</Button></DialogFooter></DialogContent></Dialog>;
}

function PropertiesPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Property | null>(null);
  const [editTarget, setEditTarget] = useState<Property | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Property | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);
  const cache = useQueryClient();
  const properties = useQuery({
    queryKey: ["internal-crm", "published-properties"],
    queryFn: () => searchProperties({ limit: 100, sortBy: "createdAt", sortOrder: "desc" }),
  });
  const refresh = () => {
    void cache.invalidateQueries({ queryKey: ["internal-crm", "published-properties"] });
  };
  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (properties.data?.items ?? []).filter((property) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "sale"
          ? property.transaction === "vente"
          : property.transaction === "location");
      const matchesQuery =
        !term ||
        [
          property.title,
          property.reference,
          property.type,
          property.city,
          property.district,
          property.agency?.name,
          property.agent?.name,
        ].some((value) => value?.toLowerCase().includes(term));
      return matchesFilter && matchesQuery;
    });
  }, [filter, properties.data?.items, query]);
  const archive = useMutation({
    mutationFn: () => archiveCrmProperty(archiveTarget!.id),
    onSuccess: () => {
      toast.success("Bien archivé");
      setArchiveTarget(null);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Archivage impossible"),
  });
  const remove = useMutation({
    mutationFn: () => deleteCrmProperty(deleteTarget!.id),
    onSuccess: () => {
      toast.success("Bien supprimé");
      setDeleteTarget(null);
      refresh();
    },
    onError: (error: Error) => toast.error(error.message || "Suppression impossible"),
  });
  return (
    <Page>
      <Card
        titre={`${properties.data?.total ?? 0} biens publiés sur le site`}
        sousTitre="Toutes les annonces actuellement visibles par le public"
      >
        <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
          <div className="relative min-w-60 flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Rechercher un bien, une référence, une commune..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {(
            [
              ["all", "Tous"],
              ["rental", "Location"],
              ["sale", "Vente"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              size="sm"
              variant={filter === value ? "default" : "outline"}
              onClick={() => setFilter(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        {properties.isLoading ? (
          <div className="grid min-h-52 place-items-center">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : properties.isError ? (
          <div className="px-4 py-12 text-center text-sm text-destructive">
            Impossible de charger les biens publiés.
          </div>
        ) : rows.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            Aucun bien ne correspond à cette recherche.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <thead>
                <tr>
                  <Th>Bien</Th>
                  <Th>Référence</Th>
                  <Th>Localisation</Th>
                  <Th>Type</Th>
                  <Th>Ch./SdB</Th>
                  <Th>Surface</Th>
                  <Th>Prix</Th>
                  <Th>Publié par</Th>
                  <Th>Publication</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((property) => (
                  <Tr
                    key={property.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    onClick={() => setSelected(property)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelected(property);
                      }
                    }}
                  >
                    <Td>
                      <div className="max-w-60 truncate font-semibold text-primary hover:underline">
                        {property.title}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {transactionLabel[property.transaction]}
                      </div>
                    </Td>
                    <Td className="num text-muted-foreground">{property.reference}</Td>
                    <Td>
                      <div>{property.district}</div>
                      <div className="text-[11px] text-muted-foreground">{property.city}</div>
                    </Td>
                    <Td>{property.type}</Td>
                    <Td className="num">
                      {property.bedrooms || "—"} / {property.bathrooms || "—"}
                    </Td>
                    <Td className="num">{property.surface ? `${property.surface} m²` : "—"}</Td>
                    <Td className="num whitespace-nowrap font-semibold">{price(property)}</Td>
                    <Td className="max-w-44 truncate">
                      {property.agency?.name ?? property.agent?.name ?? "Particulier"}
                    </Td>
                    <Td className="num whitespace-nowrap text-muted-foreground">
                      {dateFr(property.publishedAt)}
                    </Td>
                    <Td className="text-right" onClick={(event) => event.stopPropagation()}>
                      <div className="flex justify-end gap-1">
                        <Button
                          size="iconSm"
                          variant="ghost"
                          aria-label="Modifier"
                          title="Modifier"
                          onClick={() => setEditTarget(property)}
                        >
                          <Edit3 className="size-4" />
                        </Button>
                        <Button
                          size="iconSm"
                          variant="ghost"
                          aria-label="Archiver"
                          title="Archiver"
                          onClick={() => setArchiveTarget(property)}
                        >
                          <Archive className="size-4" />
                        </Button>
                        <Button
                          size="iconSm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          aria-label="Supprimer"
                          title="Supprimer"
                          onClick={() => setDeleteTarget(property)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
      {selected && <Detail property={selected} onClose={() => setSelected(null)} />}
      {editTarget && (
        <EditPropertyDialog
          property={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={() => {
            setEditTarget(null);
            refresh();
          }}
        />
      )}
      <Dialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => !open && setArchiveTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archiver ce bien ?</DialogTitle>
            <DialogDescription>
              « {archiveTarget?.title} » ne sera plus visible dans les biens actifs. Il restera
              disponible dans les archives CRM.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setArchiveTarget(null)}>
              Annuler
            </Button>
            <Button disabled={archive.isPending} onClick={() => archive.mutate()}>
              {archive.isPending && <LoaderCircle className="size-4 animate-spin" />} Archiver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer ce bien ?</DialogTitle>
            <DialogDescription>
              Cette suppression est logique : l’historique du bien est conservé dans le CRM.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending && <LoaderCircle className="size-4 animate-spin" />} Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
