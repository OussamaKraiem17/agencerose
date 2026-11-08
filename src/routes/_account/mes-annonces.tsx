import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  FilePenLine,
  LoaderCircle,
  MapPin,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPropertyPrice } from "@/lib/format";
import { getMyPropertyListings, type MyPropertyListing, type MyPropertyStatus } from "@/lib/api";

export const Route = createFileRoute("/_account/mes-annonces")({
  head: () => ({
    meta: [
      { title: "Mes annonces | AgenceRose" },
      {
        name: "description",
        content:
          "Suivez la publication et les demandes de correction de vos annonces immobilières.",
      },
    ],
  }),
  component: MyListingsPage,
});

type Filter = "ALL" | "ACTIVE" | "REVIEW" | "CORRECTION" | "CLOSED";

const STATUS: Record<MyPropertyStatus, { label: string; description: string; className: string }> =
  {
    DRAFT: {
      label: "Brouillon",
      description: "Cette annonce n'a pas encore été envoyée pour validation.",
      className: "bg-muted text-muted-foreground",
    },
    PENDING_VERIFICATION: {
      label: "Validation en attente",
      description: "Votre annonce a bien été reçue et attend son examen.",
      className: "bg-warning/15 text-warning-foreground",
    },
    PENDING_DOCUMENTS: {
      label: "Documents requis",
      description: "Des documents complémentaires sont nécessaires avant validation.",
      className: "bg-warning/15 text-warning-foreground",
    },
    PENDING_MANDATE: {
      label: "Mandat en attente",
      description: "Le mandat immobilier doit être finalisé.",
      className: "bg-warning/15 text-warning-foreground",
    },
    UNDER_REVIEW: {
      label: "En cours d'examen",
      description: "L'équipe de modération examine actuellement votre annonce.",
      className: "bg-info/15 text-info",
    },
    CORRECTION_REQUESTED: {
      label: "Correction demandée",
      description: "Modifiez les éléments signalés puis renvoyez l'annonce.",
      className: "bg-primary/12 text-primary",
    },
    REJECTED: {
      label: "Refusée",
      description: "Cette annonce n'a pas été acceptée par la modération.",
      className: "bg-destructive/12 text-destructive",
    },
    APPROVED: {
      label: "Approuvée",
      description: "L'annonce est approuvée et sera bientôt publiée.",
      className: "bg-success/15 text-success",
    },
    PUBLISHED: {
      label: "Publiée",
      description: "Votre annonce est visible par les visiteurs du site.",
      className: "bg-success/15 text-success",
    },
    OPTIONED: {
      label: "Sous option",
      description: "Une option est actuellement enregistrée sur ce bien.",
      className: "bg-info/15 text-info",
    },
    SOLD_RENTED: {
      label: "Vendue ou louée",
      description: "La transaction liée à cette annonce est terminée.",
      className: "bg-muted text-muted-foreground",
    },
    SUSPENDED: {
      label: "Suspendue",
      description: "La visibilité de cette annonce est temporairement suspendue.",
      className: "bg-destructive/12 text-destructive",
    },
    ARCHIVED: {
      label: "Archivée",
      description: "Cette annonce n'est plus active.",
      className: "bg-muted text-muted-foreground",
    },
  };

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "ALL", label: "Toutes" },
  { value: "ACTIVE", label: "Publiées" },
  { value: "REVIEW", label: "En validation" },
  { value: "CORRECTION", label: "À corriger" },
  { value: "CLOSED", label: "Terminées" },
];

const REVIEW_STATUSES: MyPropertyStatus[] = [
  "PENDING_VERIFICATION",
  "PENDING_DOCUMENTS",
  "PENDING_MANDATE",
  "UNDER_REVIEW",
  "APPROVED",
];

function MyListingsPage() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const query = useQuery({
    queryKey: ["account", "property-listings"],
    queryFn: getMyPropertyListings,
  });
  const listings = query.data ?? [];
  const filtered = useMemo(
    () => listings.filter((listing) => matchesFilter(listing, filter)),
    [listings, filter],
  );
  const correctionCount = listings.filter((item) => item.status === "CORRECTION_REQUESTED").length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Espace propriétaire
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Mes annonces</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Suivez chaque étape de validation et répondez aux demandes de correction de l'équipe
            Agence Rose.
          </p>
        </div>
        <Button asChild className="self-start sm:self-auto">
          <Link to="/deposer-une-annonce" search={{ propertyId: undefined, mode: "new" }}>
            <Plus /> Déposer une annonce
          </Link>
        </Button>
      </div>

      <section
        className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Résumé des annonces"
      >
        <Summary label="Total" value={listings.length} icon={Building2} />
        <Summary
          label="Publiées"
          value={listings.filter((item) => item.status === "PUBLISHED").length}
          icon={CheckCircle2}
        />
        <Summary
          label="En validation"
          value={listings.filter((item) => REVIEW_STATUSES.includes(item.status)).length}
          icon={CircleDashed}
        />
        <Summary
          label="À corriger"
          value={correctionCount}
          icon={AlertCircle}
          alert={correctionCount > 0}
        />
      </section>

      <div
        className="mt-8 flex gap-1 overflow-x-auto border-b border-border"
        role="tablist"
        aria-label="Filtrer les annonces"
      >
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              filter === item.value
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <div className="grid min-h-64 place-items-center text-sm text-muted-foreground">
          <LoaderCircle className="size-6 animate-spin" />
        </div>
      ) : query.isError ? (
        <div className="mt-8 border border-destructive/25 bg-destructive/5 px-5 py-8 text-center">
          <AlertCircle className="mx-auto size-7 text-destructive" />
          <p className="mt-3 text-sm font-semibold">Impossible de charger vos annonces.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => query.refetch()}>
            Réessayer
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState hasListings={listings.length > 0} />
      ) : (
        <section className="mt-6 space-y-4" aria-label="Liste de mes annonces">
          {filtered.map((listing) => (
            <ListingRow key={listing.id} listing={listing} />
          ))}
        </section>
      )}
    </main>
  );
}

function ListingRow({ listing }: { listing: MyPropertyListing }) {
  const status = STATUS[listing.status];
  const image = listing.media.find((item) => item.type === "PHOTO")?.url;
  const decision = listing.statusHistory.find((entry) => entry.toStatus === listing.status);
  const canEdit = listing.status === "DRAFT" || listing.status === "CORRECTION_REQUESTED";
  const actionLabel =
    listing.status === "CORRECTION_REQUESTED" ? "Corriger l'annonce" : "Continuer";

  return (
    <article className="overflow-hidden rounded-md border border-border bg-card shadow-[var(--shadow-soft)]">
      <div className="grid sm:grid-cols-[180px_minmax(0,1fr)]">
        <div className="h-44 bg-muted sm:h-full sm:min-h-48">
          {image ? (
            <img src={image} alt="" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-muted-foreground">
              <Building2 className="size-8" />
            </div>
          )}
        </div>
        <div className="min-w-0 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}>
                  {status.label}
                </span>
                <span className="text-xs text-muted-foreground">{listing.reference}</span>
              </div>
              <h2 className="mt-3 truncate text-xl font-bold">
                {listing.title || "Annonce sans titre"}
              </h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4 shrink-0" />
                {[listing.commune, listing.city, listing.province].filter(Boolean).join(", ") ||
                  "Localisation à compléter"}
              </p>
            </div>
            <div className="shrink-0 lg:text-right">
              <p className="text-lg font-extrabold">{formatPrice(listing)}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground lg:justify-end">
                <CalendarClock className="size-3.5" /> Mise à jour {formatDate(listing.updatedAt)}
              </p>
            </div>
          </div>

          <div
            className={`mt-5 border-l-2 px-3 py-2.5 ${listing.status === "CORRECTION_REQUESTED" ? "border-primary bg-primary/5" : "border-border bg-muted/35"}`}
          >
            <p className="text-sm font-semibold">{status.description}</p>
            {decision?.reason ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Motif : {decision.reason}
              </p>
            ) : null}
          </div>

          {canEdit ? (
            <div className="mt-5 flex justify-end">
              <Button
                asChild
                variant={listing.status === "CORRECTION_REQUESTED" ? "default" : "outline"}
              >
                <Link
                  to="/deposer-une-annonce"
                  search={{ propertyId: listing.id, mode: undefined }}
                >
                  <FilePenLine /> {actionLabel}
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function Summary({
  label,
  value,
  icon: Icon,
  alert = false,
}: {
  label: string;
  value: number;
  icon: typeof Building2;
  alert?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 border px-4 py-4 ${alert ? "border-primary/30 bg-primary/5" : "border-border bg-card"}`}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-md ${alert ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
      >
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-2xl font-extrabold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function EmptyState({ hasListings }: { hasListings: boolean }) {
  return (
    <div className="mt-8 border border-border bg-card px-6 py-14 text-center">
      <Building2 className="mx-auto size-9 text-muted-foreground" />
      <h2 className="mt-4 text-lg font-bold">
        {hasListings ? "Aucune annonce dans cette catégorie" : "Vous n'avez pas encore d'annonce"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {hasListings
          ? "Choisissez un autre filtre pour voir vos annonces."
          : "Créez votre première annonce et suivez sa validation depuis cette page."}
      </p>
      {!hasListings ? (
        <Button asChild className="mt-6">
          <Link to="/deposer-une-annonce" search={{ propertyId: undefined, mode: "new" }}>
            <Plus /> Déposer une annonce
          </Link>
        </Button>
      ) : null}
    </div>
  );
}

function matchesFilter(listing: MyPropertyListing, filter: Filter) {
  if (filter === "ALL") return true;
  if (filter === "ACTIVE") return ["PUBLISHED", "OPTIONED"].includes(listing.status);
  if (filter === "REVIEW") return REVIEW_STATUSES.includes(listing.status);
  if (filter === "CORRECTION")
    return ["DRAFT", "CORRECTION_REQUESTED", "REJECTED", "SUSPENDED"].includes(listing.status);
  return ["SOLD_RENTED", "ARCHIVED"].includes(listing.status);
}

function formatPrice(listing: MyPropertyListing) {
  return formatPropertyPrice(listing, "fr", true);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
