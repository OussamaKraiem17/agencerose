import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  LoaderCircle,
  Lock,
  RefreshCw,
  Search,
} from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAdminAudit, type AdminAuditRecord } from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/audit")({ component: AuditPage });

type Scope = "CRM" | "ALL";
type Category = "ALL" | "CLIENT" | "NOTE" | "FOLLOW_UP" | "PROPERTY" | "OWNER";
type Period = "ALL" | "TODAY" | "7D" | "30D";

function AuditPage() {
  const [scope, setScope] = useState<Scope>("CRM");
  const [category, setCategory] = useState<Category>("ALL");
  const [period, setPeriod] = useState<Period>("ALL");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminAuditRecord | null>(null);
  const limit = 50;
  const query = useQuery({
    queryKey: ["admin", "audit", scope, category, period, deferredSearch, page],
    queryFn: () =>
      getAdminAudit({ scope, category, period, q: deferredSearch.trim(), page, limit }),
    placeholderData: (previous) => previous,
    refetchInterval: 15_000,
  });
  const data = query.data;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / limit));

  return (
    <>
      <PageHeader
        titre="Historique des actions"
        description="Retrouvez les actions réalisées par l'équipe CRM."
        actions={
          <>
            <Pastille>
              <Lock className="size-3" /> Consultation uniquement
            </Pastille>
            <Button
              size="sm"
              variant="outline"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw className={query.isFetching ? "size-3.5 animate-spin" : "size-3.5"} />
              Actualiser
            </Button>
          </>
        }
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
            placeholder="Rechercher un membre ou une action..."
            className="h-8 pl-8 text-[13px]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value as Category);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 w-44 text-xs">
              <SelectValue placeholder="Type d'action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Toutes les actions</SelectItem>
              <SelectItem value="CLIENT">Clients</SelectItem>
              <SelectItem value="NOTE">Notes</SelectItem>
              <SelectItem value="FOLLOW_UP">Relances</SelectItem>
              <SelectItem value="PROPERTY">Annonces</SelectItem>
              <SelectItem value="OWNER">Propriétaires</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={period}
            onValueChange={(value) => {
              setPeriod(value as Period);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 w-40 text-xs">
              <SelectValue placeholder="Période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Toutes les dates</SelectItem>
              <SelectItem value="TODAY">Aujourd'hui</SelectItem>
              <SelectItem value="7D">7 derniers jours</SelectItem>
              <SelectItem value="30D">30 derniers jours</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex rounded-md border border-border p-0.5">
          {(["CRM", "ALL"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setScope(value);
                setPage(1);
              }}
              className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                scope === value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {value === "CRM" ? "Historique CRM" : "Toutes les actions"}
            </button>
          ))}
        </div>
      </div>

      {query.isLoading ? (
        <div className="grid min-h-72 place-items-center text-muted-foreground">
          <LoaderCircle className="size-5 animate-spin" />
        </div>
      ) : (
        <Tableau>
          <thead>
            <tr>
              <Th>Membre</Th>
              <Th>Action effectuée</Th>
              <Th>Concernant</Th>
              <Th>Date</Th>
              <Th className="text-right">Détails</Th>
            </tr>
          </thead>
          <tbody>
            {data?.items.length ? (
              data.items.map((audit) => (
                <tr key={audit.id} className="transition-colors hover:bg-secondary/60">
                  <Td>
                    <span className="block font-semibold">{actorName(audit)}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {roleLabel(audit.actor?.internalRole)}
                    </span>
                  </Td>
                  <Td>
                    <span className="font-medium">{actionLabel(audit.action)}</span>
                  </Td>
                  <Td>
                    <Pastille ton="info">{entityLabel(audit.action)}</Pastille>
                  </Td>
                  <Td className="whitespace-nowrap tabular-nums">
                    {new Date(audit.createdAt).toLocaleString("fr-FR")}
                  </Td>
                  <Td className="text-right">
                    <Button
                      size="icon"
                      variant="outline"
                      title="Voir les détails"
                      onClick={() => setSelected(audit)}
                    >
                      <Eye className="size-4" />
                    </Button>
                  </Td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-12 text-center text-muted-foreground">
                  Aucune activité enregistrée pour cette sélection.
                </td>
              </tr>
            )}
          </tbody>
        </Tableau>
      )}

      {data && data.total > 0 ? (
        <div className="mt-3 flex items-center justify-between text-[12px] text-muted-foreground">
          <span>
            {data.total} action{data.total === 1 ? "" : "s"} - page {page} sur {pages}
          </span>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              title="Page précédente"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="outline"
              disabled={page >= pages}
              onClick={() => setPage((value) => value + 1)}
              title="Page suivante"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      <AuditDetails audit={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function actorName(audit: AdminAuditRecord) {
  const name = [audit.actor?.firstName, audit.actor?.lastName].filter(Boolean).join(" ");
  return name || audit.actor?.email || "Système";
}

function roleLabel(role?: string | null) {
  if (role === "MANAGER") return "Responsable CRM";
  if (role === "MODERATOR") return "Modérateur";
  if (role === "FINANCE") return "Équipe financière";
  if (role === "ADMIN" || role === "SUPER_ADMIN") return "Administration";
  return "Membre de l'équipe";
}

function entityLabel(action: string) {
  const normalized = action.toLowerCase();
  if (normalized.includes("clients")) return "Client";
  if (normalized.includes("notes")) return "Note client";
  if (normalized.includes("follow-ups")) return "Relance";
  if (normalized.includes("moderation")) return "Annonce";
  if (normalized.includes("owners")) return "Propriétaire";
  if (normalized.includes("properties")) return "Annonce";
  return "Dossier CRM";
}

function actionLabel(action: string) {
  const normalized = action.toLowerCase();
  if (normalized.includes("moderation/properties") && normalized.includes("decision"))
    return "Décision de modération";
  if (
    normalized.includes("internal/clients") &&
    normalized.startsWith("post") &&
    normalized.includes("archive")
  )
    return "Archivage d'un client";
  if (
    normalized.includes("internal/clients") &&
    normalized.startsWith("post") &&
    normalized.includes("restore")
  )
    return "Restauration d'un client";
  if (normalized.includes("internal/clients") && normalized.startsWith("post"))
    return "Création d'un client CRM";
  if (normalized.includes("internal/clients") && normalized.startsWith("patch"))
    return "Modification d'un client CRM";
  if (normalized.includes("internal/clients") && normalized.startsWith("delete"))
    return "Suppression d'un client CRM";
  if (normalized.includes("internal/notes") && normalized.startsWith("post"))
    return "Ajout d'une note CRM";
  if (normalized.includes("internal/notes") && normalized.startsWith("patch"))
    return "Modification d'une note CRM";
  if (normalized.includes("internal/notes") && normalized.startsWith("delete"))
    return "Suppression d'une note CRM";
  if (normalized.includes("internal/follow-ups") && normalized.startsWith("post"))
    return "Création d'une relance";
  if (normalized.includes("internal/follow-ups") && normalized.startsWith("patch"))
    return "Mise à jour d'une relance";
  if (normalized.includes("internal/follow-ups") && normalized.startsWith("delete"))
    return "Suppression d'une relance";
  if (normalized.includes("internal/owners")) return "Création d'un propriétaire CRM";
  if (normalized.startsWith("post")) return "Création CRM";
  if (normalized.startsWith("patch") || normalized.startsWith("put")) return "Modification CRM";
  if (normalized.startsWith("delete")) return "Suppression CRM";
  return "Mise à jour d'un dossier CRM";
}

function AuditDetails({ audit, onClose }: { audit: AdminAuditRecord | null; onClose: () => void }) {
  if (!audit) return null;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{actionLabel(audit.action)}</DialogTitle>
          <DialogDescription>
            {actorName(audit)} - {new Date(audit.createdAt).toLocaleString("fr-FR")}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <FriendlyDetails title="Avant l'action" value={audit.before} />
          <FriendlyDetails title="Après l'action" value={audit.after} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

const fieldLabels: Record<string, string> = {
  fullName: "Nom complet",
  email: "Adresse e-mail",
  phone: "Téléphone",
  whatsapp: "WhatsApp",
  company: "Société",
  role: "Fonction",
  clientType: "Type de client",
  requirementTransactionType: "Projet",
  propertyTypeNeeded: "Type de bien recherché",
  preferredLocation: "Zone recherchée",
  budgetMin: "Budget minimum",
  budgetMax: "Budget maximum",
  currency: "Devise",
  urgency: "Urgence",
  priority: "Priorité",
  salesStage: "Étape du suivi",
  nextFollowUpAt: "Prochain contact",
  preferredContact: "Moyen de contact",
  notes: "Notes",
  importantThings: "Informations importantes",
  status: "Statut",
  reason: "Motif",
  decisionMaker: "Décideur",
  createdAt: "Date de création",
  updatedAt: "Dernière mise à jour",
  archivedAt: "Date d'archivage",
  propertyId: "Annonce concernée",
};

function FriendlyDetails({ title, value }: { title: string; value: unknown }) {
  return (
    <section className="min-w-0">
      <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{title}</h3>
      <div className="max-h-96 overflow-auto rounded-md border border-border bg-secondary/40 p-3">
        {value && typeof value === "object" && !Array.isArray(value) ? (
          <dl className="grid gap-2">
            {Object.entries(value as Record<string, unknown>)
              .filter(
                ([key]) =>
                  ![
                    "id",
                    "createdById",
                    "userId",
                    "propertyId",
                    "entityId",
                    "entityType",
                    "action",
                    "ipAddress",
                    "internalRole",
                  ].includes(key),
              )
              .map(([key, entry]) => (
                <div
                  key={key}
                  className="flex flex-wrap justify-between gap-2 border-b border-border/60 pb-1.5 last:border-0 last:pb-0"
                >
                  <dt className="text-xs text-muted-foreground">
                    {fieldLabels[key] ?? humanize(key)}
                  </dt>
                  <dd className="max-w-[65%] text-right text-xs font-medium">
                    {displayValue(entry)}
                  </dd>
                </div>
              ))}
          </dl>
        ) : (
          <p className="text-xs text-muted-foreground">Aucune information disponible.</p>
        )}
      </div>
    </section>
  );
}

function humanize(key: string) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function displayValue(value: unknown): string {
  if (value == null || value === "") return "Non renseigné";
  if (typeof value === "boolean") return value ? "Oui" : "Non";
  if (typeof value === "number") return new Intl.NumberFormat("fr-FR").format(value);
  if (typeof value === "string") {
    if (/date|At$/.test(value) && !Number.isNaN(Date.parse(value))) {
      return new Date(value).toLocaleString("fr-FR");
    }
    return value;
  }
  if (Array.isArray(value)) return value.map((entry) => displayValue(entry)).join(", ");
  return "Informations disponibles";
}
