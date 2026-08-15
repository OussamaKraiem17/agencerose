import { useDeferredValue, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ChevronLeft, ChevronRight, Eye, LoaderCircle, Search } from "lucide-react";
import { PageHeader, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getAdminCrmClients, type AdminCrmClient } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/clients-crm")({
  head: () => ({ meta: [{ title: "Clients CRM - Administration Agence Rose" }] }),
  component: AdminCrmClientsPage,
});

type StatusFilter = "ALL" | "ACTIVE" | "ARCHIVED";

const filters: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "Tous" },
  { value: "ACTIVE", label: "Actifs" },
  { value: "ARCHIVED", label: "Archivés" },
];

const money = (value: number | string | null | undefined, currency: "USD" | "CDF") =>
  value == null
    ? "-"
    : new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(Number(value));

const date = (value?: string | null) =>
  value ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(value)) : "-";

function AdminCrmClientsPage() {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminCrmClient | null>(null);
  const limit = 25;
  const query = useQuery({
    queryKey: ["admin", "crm-clients", deferredSearch, status, page],
    queryFn: () => getAdminCrmClients({ q: deferredSearch.trim(), status, page, limit }),
    placeholderData: (previous) => previous,
  });
  const data = query.data;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / limit));

  return (
    <>
      <PageHeader
        titre="Clients CRM"
        description="Vue administrative en lecture seule de tous les clients enregistrés par l'équipe CRM."
        actions={<Pastille>{data?.counts.all ?? 0} clients au total</Pastille>}
      />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-64 flex-1 sm:max-w-md">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Nom, téléphone, email, société, localisation..."
            className="h-8 pl-8 text-[13px]"
          />
        </div>
        <div className="flex rounded-md border border-border p-0.5">
          {filters.map((filter) => {
            const count =
              filter.value === "ALL"
                ? data?.counts.all
                : filter.value === "ACTIVE"
                  ? data?.counts.active
                  : data?.counts.archived;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  setStatus(filter.value);
                  setPage(1);
                }}
                className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  status === filter.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                {filter.label} ({count ?? 0})
              </button>
            );
          })}
        </div>
      </div>

      {query.isLoading ? (
        <div className="grid min-h-72 place-items-center text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" />
        </div>
      ) : query.error ? (
        <div className="grid min-h-72 place-items-center rounded-md border border-border bg-card text-center">
          <div>
            <AlertTriangle className="mx-auto size-6 text-primary" />
            <p className="mt-2 text-sm font-semibold">Impossible de charger les clients CRM.</p>
            <Button className="mt-3" size="sm" variant="outline" onClick={() => query.refetch()}>
              Réessayer
            </Button>
          </div>
        </div>
      ) : (
        <Tableau>
          <thead>
            <tr>
              <Th>Client</Th>
              <Th>Contact</Th>
              <Th>Recherche</Th>
              <Th>Budget</Th>
              <Th>Suivi</Th>
              <Th>Responsable CRM</Th>
              <Th>Statut</Th>
              <Th className="text-right">Détails</Th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length ? (
              data.items.map((client) => (
                <ClientRow key={client.id} client={client} onView={() => setSelected(client)} />
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-muted-foreground">
                  Aucun client ne correspond à cette recherche.
                </td>
              </tr>
            )}
          </tbody>
        </Tableau>
      )}

      {data && data.total > 0 ? (
        <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
          <span>
            {data.total} résultat{data.total === 1 ? "" : "s"} - page {page} sur {pages}
          </span>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="outline"
              disabled={page <= 1 || query.isFetching}
              onClick={() => setPage((value) => value - 1)}
              title="Page précédente"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              disabled={page >= pages || query.isFetching}
              onClick={() => setPage((value) => value + 1)}
              title="Page suivante"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      <ClientDialog client={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function ClientRow({ client, onView }: { client: AdminCrmClient; onView: () => void }) {
  const creatorName = [client.createdBy?.firstName, client.createdBy?.lastName]
    .filter(Boolean)
    .join(" ");
  return (
    <tr className="transition-colors hover:bg-secondary/60">
      <Td>
        <span className="block font-semibold">{client.fullName}</span>
        <span className="text-[11px] text-muted-foreground">
          {client.company || client.clientType || "Client CRM"}
        </span>
      </Td>
      <Td>
        <span className="block">{client.phone || client.whatsapp || "-"}</span>
        <span className="text-[11px] text-muted-foreground">{client.email || "-"}</span>
      </Td>
      <Td>
        <span className="block">
          {client.requirementTransactionType || "-"}
          {client.propertyTypeNeeded ? ` - ${client.propertyTypeNeeded}` : ""}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {client.preferredLocation || "Localisation non précisée"}
        </span>
      </Td>
      <Td className="tabular-nums">
        {money(client.budgetMin, client.currency)}
        <span className="block text-[11px] text-muted-foreground">
          à {money(client.budgetMax, client.currency)}
        </span>
      </Td>
      <Td>
        <div className="flex flex-wrap gap-1">
          {client.priority ? (
            <Pastille
              ton={
                client.priority === "Chaud"
                  ? "rouge"
                  : client.priority === "Tiède"
                    ? "orange"
                    : "info"
              }
            >
              {client.priority}
            </Pastille>
          ) : null}
          {client.salesStage ? <Pastille>{client.salesStage}</Pastille> : null}
        </div>
      </Td>
      <Td>
        <span className="block font-medium">
          {creatorName || client.createdBy?.email || "Compte inconnu"}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {client.createdBy?.internalRole || client.createdById}
        </span>
      </Td>
      <Td>
        <Pastille ton={client.archivedAt ? "neutre" : "vert"}>
          {client.archivedAt ? "Archivé" : "Actif"}
        </Pastille>
        <span className="mt-1 block text-[10px] text-muted-foreground">
          Maj {date(client.updatedAt)}
        </span>
      </Td>
      <Td className="text-right">
        <Button size="icon" variant="outline" title={`Voir ${client.fullName}`} onClick={onView}>
          <Eye className="size-4" />
        </Button>
      </Td>
    </tr>
  );
}

function ClientDialog({ client, onClose }: { client: AdminCrmClient | null; onClose: () => void }) {
  if (!client) return null;
  const creatorName = [client.createdBy?.firstName, client.createdBy?.lastName]
    .filter(Boolean)
    .join(" ");
  const fields: Array<[string, ReactNode]> = [
    ["Téléphone", client.phone],
    ["WhatsApp", client.whatsapp],
    ["Email", client.email],
    ["Type de client", client.clientType],
    ["Société", client.company],
    ["Poste", client.role],
    ["Transaction", client.requirementTransactionType],
    ["Type de bien", client.propertyTypeNeeded],
    ["Localisation", client.preferredLocation],
    ["Budget minimum", money(client.budgetMin, client.currency)],
    ["Budget maximum", money(client.budgetMax, client.currency)],
    ["Urgence", client.urgency],
    ["Chambres", client.bedroomsNeeded],
    ["Salles de bain", client.bathroomsNeeded],
    ["Source", client.leadSource],
    ["Contact préféré", client.preferredContact],
    ["Prochain suivi", date(client.nextFollowUpAt)],
    ["Créé le", date(client.createdAt)],
  ];
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{client.fullName}</DialogTitle>
          <DialogDescription>
            {client.archivedAt
              ? `Client archivé le ${date(client.archivedAt)}`
              : "Client CRM actif"}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          <Pastille ton={client.archivedAt ? "neutre" : "vert"}>
            {client.archivedAt ? "Archivé" : "Actif"}
          </Pastille>
          {client.priority ? <Pastille ton="orange">{client.priority}</Pastille> : null}
          {client.salesStage ? <Pastille>{client.salesStage}</Pastille> : null}
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(([label, value]) => (
            <div key={label} className="rounded-md border border-border bg-secondary/30 px-3 py-2">
              <p className="text-[10px] font-semibold uppercase text-muted-foreground">{label}</p>
              <p className="mt-1 text-sm font-medium">{value ?? "-"}</p>
            </div>
          ))}
        </div>
        <DetailBlock label="Responsable CRM">
          <p className="font-medium">
            {creatorName || client.createdBy?.email || "Compte inconnu"}
          </p>
          <p className="text-xs text-muted-foreground">
            {client.createdBy?.internalRole || client.createdById}
          </p>
        </DetailBlock>
        <DetailBlock label="Informations importantes">
          <p className="whitespace-pre-wrap">{client.importantThings || "-"}</p>
        </DetailBlock>
        <DetailBlock label="Notes">
          <p className="whitespace-pre-wrap">{client.notes || "Aucune note."}</p>
        </DetailBlock>
      </DialogContent>
    </Dialog>
  );
}

function DetailBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-border px-3 py-3 text-sm">
      <p className="text-[10px] font-semibold uppercase text-muted-foreground">{label}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}
