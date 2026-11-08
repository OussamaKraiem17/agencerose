import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, LoaderCircle, MapPin, SlidersHorizontal } from "lucide-react";
import { Card, Page } from "@/components/crm/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getClientsForProperty,
  getMatchingOptions,
  getPropertiesForClient,
  type MatchingClient,
  type MatchingProperty,
  type PropertyClientMatch,
} from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/matching")({
  head: () => ({ meta: [{ title: "Moteur de matching — Agence Rose CRM" }] }),
  component: MatchingPage,
});

type Direction = "client" | "property";

function money(value: number | string | null | undefined, currency: "USD" | "CDF") {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function clientSubtitle(client: MatchingClient) {
  const budget =
    client.budgetMax != null
      ? `${money(client.budgetMax, client.currency)} max`
      : "budget non renseigné";
  return [client.propertyTypeNeeded, client.preferredLocation, budget].filter(Boolean).join(" · ");
}

function propertySubtitle(property: MatchingProperty) {
  return [
    [property.neighborhood, property.commune, property.city].filter(Boolean).join(", "),
    `${property.bedrooms ?? "—"} ch.`,
    money(property.price, property.currency),
  ]
    .filter(Boolean)
    .join(" · ");
}

function ScoreCircle({ score, muted = false }: { score: number; muted?: boolean }) {
  const tone =
    score >= 80
      ? "border-success/30 bg-success/12 text-success"
      : score >= 60
        ? "border-warning/35 bg-warning/15 text-warning-foreground dark:text-warning"
        : "border-destructive/30 bg-destructive/10 text-destructive";
  return (
    <div
      className={`grid size-14 shrink-0 place-items-center rounded-full border text-sm font-bold ${muted ? "bg-muted text-foreground" : tone}`}
    >
      {score}%
    </div>
  );
}

function MatchRow({
  match,
  direction,
  onOpen,
}: {
  match: PropertyClientMatch;
  direction: Direction;
  onOpen: () => void;
}) {
  const main = direction === "client" ? match.property.title : match.client.fullName;
  const sub =
    direction === "client" ? propertySubtitle(match.property) : clientSubtitle(match.client);
  const directionalScore =
    direction === "client" ? match.scores.clientToProperty : match.scores.propertyToClient;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-muted/40"
    >
      <ScoreCircle score={match.scores.global} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold">{main}</span>
          {!match.eligible && <Badge variant="destructive">Incompatible</Badge>}
        </div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground">{sub}</div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {match.strengths.slice(0, 2).map((item) => (
            <Badge key={item} variant="secondary" className="max-w-64 truncate font-normal">
              {item}
            </Badge>
          ))}
        </div>
      </div>
      <div className="hidden text-right text-xs text-muted-foreground sm:block">
        <div className="font-semibold text-foreground">{directionalScore}% dans ce sens</div>
        <div>Confiance {match.scores.confidence}%</div>
      </div>
    </button>
  );
}

function MatchDetails({ match, onClose }: { match: PropertyClientMatch; onClose: () => void }) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {match.client.fullName} ↔ {match.property.title}
          </DialogTitle>
          <DialogDescription>Pourquoi cette correspondance obtient ce score.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            ["Score global", match.scores.global],
            ["Client → bien", match.scores.clientToProperty],
            ["Bien → client", match.scores.propertyToClient],
            ["Confiance", match.scores.confidence],
          ].map(([label, score]) => (
            <div key={String(label)} className="rounded-lg border bg-muted/20 p-3">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="mt-1 text-2xl font-bold">{score}%</div>
            </div>
          ))}
        </div>
        {match.blockers.length > 0 && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm">
            <div className="mb-1 flex items-center gap-2 font-semibold text-destructive">
              <AlertTriangle className="size-4" /> Critères bloquants
            </div>
            {match.blockers.map((item) => (
              <div key={item}>• {item}</div>
            ))}
          </div>
        )}
        <div className="overflow-hidden rounded-lg border">
          <div className="grid grid-cols-[1fr_90px_90px] gap-2 bg-muted/50 px-3 py-2 text-xs font-semibold sm:grid-cols-[1fr_1fr_1fr_90px_90px]">
            <span>Critère</span>
            <span className="hidden sm:block">Client</span>
            <span className="hidden sm:block">Bien</span>
            <span>Client → bien</span>
            <span>Bien → client</span>
          </div>
          {match.factors.map((factor) => (
            <div
              key={factor.key}
              className="grid grid-cols-[1fr_90px_90px] gap-2 border-t px-3 py-2.5 text-xs sm:grid-cols-[1fr_1fr_1fr_90px_90px]"
            >
              <div>
                <div className="flex items-center gap-1.5 font-semibold">
                  {factor.status === "MATCH" ? (
                    <CheckCircle2 className="size-3.5 text-success" />
                  ) : factor.status === "MISMATCH" ? (
                    <AlertTriangle className="size-3.5 text-destructive" />
                  ) : null}
                  {factor.label}
                </div>
                <div className="mt-0.5 text-muted-foreground">{factor.explanation}</div>
              </div>
              <span className="hidden truncate sm:block">{factor.clientValue ?? "—"}</span>
              <span className="hidden truncate sm:block">{factor.propertyValue ?? "—"}</span>
              <span className="font-semibold">
                {factor.clientToProperty ? `${factor.clientToProperty.score}%` : "—"}
              </span>
              <span className="font-semibold">
                {factor.propertyToClient ? `${factor.propertyToClient.score}%` : "—"}
              </span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MatchingPage() {
  const [direction, setDirection] = useState<Direction>("client");
  const [clientId, setClientId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [selectedMatch, setSelectedMatch] = useState<PropertyClientMatch | null>(null);
  const options = useQuery({
    queryKey: ["internal-crm", "matching", "options"],
    queryFn: getMatchingOptions,
  });
  useEffect(() => {
    if (!clientId && options.data?.clients[0]) setClientId(options.data.clients[0].id);
    if (!propertyId && options.data?.properties[0]) setPropertyId(options.data.properties[0].id);
  }, [clientId, options.data, propertyId]);
  const matches = useQuery({
    queryKey: [
      "internal-crm",
      "matching",
      direction,
      direction === "client" ? clientId : propertyId,
    ],
    queryFn: () =>
      direction === "client"
        ? getPropertiesForClient(clientId, { limit: 50 })
        : getClientsForProperty(propertyId, { limit: 50 }),
    enabled: direction === "client" ? Boolean(clientId) : Boolean(propertyId),
  });
  const items = matches.data?.matches ?? [];

  return (
    <Page>
      <Card
        titre="Moteur de matching"
        sousTitre="Correspondances bidirectionnelles calculées à partir des besoins CRM et des biens disponibles."
      >
        <div className="grid gap-4 border-b bg-muted/20 p-4 lg:grid-cols-[auto_1fr_auto] lg:items-end">
          <div>
            <div className="mb-1.5 text-xs font-semibold">Direction du matching</div>
            <div className="flex rounded-lg border bg-background p-1">
              <Button
                size="sm"
                variant={direction === "client" ? "default" : "ghost"}
                onClick={() => setDirection("client")}
              >
                Client → biens
              </Button>
              <Button
                size="sm"
                variant={direction === "property" ? "default" : "ghost"}
                onClick={() => setDirection("property")}
              >
                Bien → clients
              </Button>
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-xs font-semibold">
              {direction === "client" ? "Client à analyser" : "Bien à analyser"}
            </div>
            {direction === "client" ? (
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un client" />
                </SelectTrigger>
                <SelectContent>
                  {options.data?.clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.fullName} — {clientSubtitle(client)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Select value={propertyId} onValueChange={setPropertyId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un bien" />
                </SelectTrigger>
                <SelectContent>
                  {options.data?.properties.map((property) => (
                    <SelectItem key={property.id} value={property.id}>
                      {property.title} — {propertySubtitle(property)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <SlidersHorizontal className="size-4" /> {items.length} correspondance
            {items.length > 1 ? "s" : ""}
          </div>
        </div>
        {options.isLoading || matches.isLoading ? (
          <div className="grid min-h-64 place-items-center">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : options.isError || matches.isError ? (
          <div className="px-4 py-12 text-center text-sm text-destructive">
            Impossible de calculer les correspondances.
          </div>
        ) : (
            direction === "client"
              ? options.data?.clients.length === 0
              : options.data?.properties.length === 0
          ) ? (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            Ajoutez au moins un client et un bien approuvé ou publié pour lancer le matching.
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            Aucune correspondance trouvée.
          </div>
        ) : (
          <div>
            {items.map((match) => (
              <MatchRow
                key={`${match.client.id}-${match.property.id}`}
                match={match}
                direction={direction}
                onOpen={() => setSelectedMatch(match)}
              />
            ))}
          </div>
        )}
      </Card>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <MapPin className="mb-2 size-4 text-primary" />
          <div className="text-sm font-semibold">Score explicable</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Chaque critère affiche sa valeur, son poids et sa contribution.
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <CheckCircle2 className="mb-2 size-4 text-success" />
          <div className="text-sm font-semibold">Deux directions</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Le besoin du client et sa maturité commerciale sont évalués séparément.
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <AlertTriangle className="mb-2 size-4 text-warning" />
          <div className="text-sm font-semibold">Blocages visibles</div>
          <p className="mt-1 text-xs text-muted-foreground">
            Transaction, type, budget et écarts importants sont clairement signalés.
          </p>
        </div>
      </div>
      {selectedMatch && (
        <MatchDetails match={selectedMatch} onClose={() => setSelectedMatch(null)} />
      )}
    </Page>
  );
}
