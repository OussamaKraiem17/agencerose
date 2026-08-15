import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { Card, Page, Table, Td, Th, Tr } from "@/components/crm/blocks";
import { dateFr } from "@/components/crm/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getArchivedCrmProperties, restoreArchivedCrmProperty, type ArchivedCrmProperty } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/biens-archives")({
  head: () => ({ meta: [{ title: "Biens archives - Agence Rose CRM" }] }),
  component: ArchivedPropertiesPage,
});

function money(property: ArchivedCrmProperty) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: property.currency, maximumFractionDigits: 0 }).format(Number(property.price));
}

function publisher(property: ArchivedCrmProperty) {
  if (property.agency?.name) return property.agency.name;
  if (property.owner?.user) return `${property.owner.user.firstName} ${property.owner.user.lastName}`;
  if (property.agent?.user) return `${property.agent.user.firstName} ${property.agent.user.lastName}`;
  return "Non rattache";
}

function ArchivedPropertiesPage() {
  const [search, setSearch] = useState("");
  const cache = useQueryClient();
  const query = useQuery({ queryKey: ["internal-crm", "properties", "archived"], queryFn: getArchivedCrmProperties });
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data?.items ?? []).filter((property) => !term || [property.title, property.reference, property.type, property.commune, property.city, publisher(property)].some((value) => value?.toLowerCase().includes(term)));
  }, [query.data?.items, search]);
  const restore = useMutation({
    mutationFn: restoreArchivedCrmProperty,
    onSuccess: async (property) => {
      await Promise.all([cache.invalidateQueries({ queryKey: ["internal-crm", "properties"] }), cache.invalidateQueries({ queryKey: ["internal-crm", "published-properties"] })]);
      toast.success(property.status === "DRAFT" ? "Bien restaure en brouillon car aucun proprietaire n'est affecte" : `Bien restaure avec le statut ${property.status}`);
    },
    onError: (error: Error) => toast.error(error.message || "Restauration impossible"),
  });
  return <Page><Card titre={`${query.data?.total ?? 0} biens archives`} sousTitre="Historique des annonces retirees du portefeuille"><div className="border-b px-4 py-3"><div className="relative max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Rechercher un bien archive..." value={search} onChange={(event) => setSearch(event.target.value)} /></div></div>{query.isLoading ? <div className="grid min-h-48 place-items-center"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div> : query.isError ? <div className="px-4 py-10 text-center text-sm text-destructive">Impossible de charger les biens archives.</div> : rows.length ? <Table><thead><tr><Th>Bien</Th><Th>Localisation</Th><Th>Prix</Th><Th>Proprietaire / agence</Th><Th>Archive le</Th><Th>Raison</Th><Th className="text-right">Action</Th></tr></thead><tbody>{rows.map((property) => { const archive = property.statusHistory[0]; return <Tr key={property.id}><Td><div className="flex items-center gap-2"><img src={property.media[0]?.url ?? "/favicon.svg"} alt="" className="size-10 rounded-md border object-cover" /><div><div className="max-w-60 truncate font-semibold">{property.title}</div><div className="text-[11px] text-muted-foreground">{property.reference} - {property.type}</div></div></div></Td><Td>{[property.commune, property.city, property.province].filter(Boolean).join(", ") || "Non renseignee"}</Td><Td className="num whitespace-nowrap font-medium">{money(property)}</Td><Td>{publisher(property)}</Td><Td className="num whitespace-nowrap">{dateFr(archive?.changedAt ?? property.withdrawnAt ?? property.updatedAt)}</Td><Td className="max-w-64 text-muted-foreground">{archive?.reason ?? property.withdrawalReason ?? "Aucune raison renseignee"}</Td><Td className="text-right"><Button size="sm" variant="outline" disabled={restore.isPending} onClick={() => restore.mutate(property.id)}><RotateCcw className="size-3.5" /> Restaurer</Button></Td></Tr>; })}</tbody></Table> : <div className="px-4 py-12 text-center text-sm text-muted-foreground">Aucun bien archive.</div>}</Card></Page>;
}
