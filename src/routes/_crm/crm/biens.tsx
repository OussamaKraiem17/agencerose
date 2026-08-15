import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { BedDouble, Bath, Building2, LoaderCircle, MapPin, Ruler, Search } from "lucide-react";
import { Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { searchProperties, type Property } from "@/lib/api";
import { cn } from "@/lib/utils";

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

function price(property: Property) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price);
}

function Detail({ property, onClose }: { property: Property; onClose: () => void }) {
  const image = property.images[0];
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
    {image && <div className="aspect-[16/7] overflow-hidden bg-muted"><img src={image} alt={property.title} className="size-full object-cover" /></div>}
    <div className="grid gap-6 px-6 pb-6">
      <DialogHeader><DialogTitle className="text-xl">{property.title}</DialogTitle><DialogDescription>{property.reference} · {property.type} · {transactionLabel[property.transaction]}</DialogDescription></DialogHeader>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="text-2xl font-bold text-primary">{price(property)}{property.transaction === "location" && <span className="text-sm font-normal text-muted-foreground"> / mois</span>}</div><div className="rounded-md border bg-success/10 px-2 py-1 text-xs font-semibold text-success">Publiée</div></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Info icon={<MapPin />} label="Localisation" value={[property.district, property.city].filter(Boolean).join(", ")} />
        <Info icon={<BedDouble />} label="Chambres" value={String(property.bedrooms || "—")} />
        <Info icon={<Bath />} label="Salles de bain" value={String(property.bathrooms || "—")} />
        <Info icon={<Ruler />} label="Surface" value={property.surface ? `${property.surface} m²` : "—"} />
      </div>
      <section><h3 className="mb-2 text-xs font-semibold uppercase text-primary">Adresse</h3><p className="rounded-lg border bg-muted/20 px-4 py-3 text-sm">{property.address}</p></section>
      <section><h3 className="mb-2 text-xs font-semibold uppercase text-primary">Description</h3><p className="whitespace-pre-wrap rounded-lg border bg-muted/20 px-4 py-3 text-sm leading-6">{property.description}</p></section>
      {property.amenities.length > 0 && <section><h3 className="mb-2 text-xs font-semibold uppercase text-primary">Équipements</h3><div className="flex flex-wrap gap-2">{property.amenities.map((item) => <span key={item} className="rounded-md border bg-muted/30 px-2 py-1 text-xs">{item}</span>)}</div></section>}
      <section className="grid gap-3 sm:grid-cols-2"><Info icon={<Building2 />} label="Publié par" value={property.agency?.name ?? property.agent?.name ?? "Propriétaire particulier"} /><Info label="Date de publication" value={dateFr(property.publishedAt)} /></section>
    </div>
  </DialogContent></Dialog>;
}

function Info({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-lg border bg-muted/20 px-3 py-3"><div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase text-muted-foreground">{icon && <span className="[&_svg]:size-3.5">{icon}</span>}{label}</div><div className="mt-1 text-sm font-medium">{value}</div></div>;
}

function PropertiesPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Property | null>(null);
  const properties = useQuery({
    queryKey: ["internal-crm", "published-properties"],
    queryFn: () => searchProperties({ limit: 100, sortBy: "createdAt", sortOrder: "desc" }),
  });
  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (properties.data?.items ?? []).filter((property) => {
      const matchesFilter = filter === "all" || (filter === "sale" ? property.transaction === "vente" : property.transaction === "location");
      const matchesQuery = !term || [property.title, property.reference, property.type, property.city, property.district, property.agency?.name, property.agent?.name].some((value) => value?.toLowerCase().includes(term));
      return matchesFilter && matchesQuery;
    });
  }, [filter, properties.data?.items, query]);

  return <Page>
    <Card titre={`${properties.data?.total ?? 0} biens publiés sur le site`} sousTitre="Toutes les annonces actuellement visibles par le public">
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <div className="relative min-w-60 flex-1 sm:max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Rechercher un bien, une référence, une commune..." value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        {([['all', 'Tous'], ['rental', 'Location'], ['sale', 'Vente']] as const).map(([value, label]) => <Button key={value} size="sm" variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)}>{label}</Button>)}
      </div>
      {properties.isLoading ? <div className="grid min-h-52 place-items-center"><LoaderCircle className="size-6 animate-spin text-muted-foreground" /></div> : properties.isError ? <div className="px-4 py-12 text-center text-sm text-destructive">Impossible de charger les biens publiés.</div> : rows.length === 0 ? <div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucun bien ne correspond à cette recherche.</div> : <Table><thead><tr><Th>Bien</Th><Th>Référence</Th><Th>Localisation</Th><Th>Type</Th><Th>Ch./SdB</Th><Th>Surface</Th><Th>Prix</Th><Th>Publié par</Th><Th>Publication</Th></tr></thead><tbody>{rows.map((property) => <Tr key={property.id} className="cursor-pointer" tabIndex={0} onClick={() => setSelected(property)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelected(property); }}><Td><div className="max-w-60 truncate font-semibold text-primary hover:underline">{property.title}</div><div className="text-[11px] text-muted-foreground">{transactionLabel[property.transaction]}</div></Td><Td className="num text-muted-foreground">{property.reference}</Td><Td><div>{property.district}</div><div className="text-[11px] text-muted-foreground">{property.city}</div></Td><Td>{property.type}</Td><Td className="num">{property.bedrooms || "—"} / {property.bathrooms || "—"}</Td><Td className="num">{property.surface ? `${property.surface} m²` : "—"}</Td><Td className="num whitespace-nowrap font-semibold">{price(property)}</Td><Td className="max-w-44 truncate">{property.agency?.name ?? property.agent?.name ?? "Particulier"}</Td><Td className="num whitespace-nowrap text-muted-foreground">{dateFr(property.publishedAt)}</Td></Tr>)}</tbody></Table>}
    </Card>
    {selected && <Detail property={selected} onClose={() => setSelected(null)} />}
  </Page>;
}
