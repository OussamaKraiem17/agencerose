import { formatPropertyPrice } from "@/lib/format";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Check,
  Download,
  FileText,
  FileWarning,
  Filter,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";
import { PageHeader, Panneau, Pastille, Tableau, Td, Th } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MediaPreview } from "@/components/listing/MediaPreview";
import { AUTHORIZATION_DECLARATION } from "@/data/listing";
import {
  assignAdminPropertyModeration,
  getPropertyDocumentDownloadUrl,
  getInternalStaff,
  getAdminPropertySubmissions,
  moderateAdminProperty,
  type AdminPropertySubmission,
} from "@/lib/api";

export const Route = createFileRoute("/_admin/admin/annonces")({
  head: () => ({ meta: [{ title: "Annonces à valider — Administration Agence Rose" }] }),
  component: AnnoncesPage,
});

const typeLabels: Record<string, string> = {
  APARTMENT: "Appartement",
  HOUSE: "Maison",
  VILLA: "Villa",
  LAND: "Terrain",
  OFFICE: "Bureau",
  COMMERCIAL: "Commercial",
  LOT: "Parcelle",
  OTHER: "Autre",
};
const checklist = [
  "Photos conformes et de bonne qualité",
  "Description claire et non trompeuse",
  "Prix et devise cohérents",
  "Localisation correctement renseignée",
  "Documents fournis vérifiés",
];
const roleLabels: Record<string, string> = {
  REALTOR: "Agent immobilier",
  COMMISSIONNAIRE: "Commissionnaire",
  AGENCY: "Agence",
  OWNER_REPRESENTATIVE: "Représentant du propriétaire",
  OTHER: "Autre",
};
const channelLabels: Record<string, string> = {
  WEBSITE: "Site web Agence Rose",
  SOCIAL_MEDIA: "Instagram et réseaux sociaux",
  DIGITAL_ADVERTISING: "Publicité digitale",
  PROPERTY_PORTALS: "Portails immobiliers",
  WHATSAPP: "WhatsApp aux clients potentiels",
  CLIENT_BROCHURES: "Propositions et brochures clients",
};
const addressVisibilityLabels: Record<string, string> = {
  FULL_ADDRESS: "Adresse complète publiable",
  NEIGHBORHOOD_ONLY: "Quartier ou zone uniquement",
  CONFIDENTIAL: "Adresse confidentielle",
};
const transactionLabels: Record<string, string> = {
  SALE: "Vente",
  RENTAL_LONG: "Location longue durée",
  RENTAL_SHORT: "Location courte durée",
  NEW_DEVELOPMENT: "Nouveau programme",
  COMMERCIAL: "Commercial",
  INVESTMENT: "Investissement",
};

function AnnoncesPage() {
  const [type, setType] = useState("Tous");
  const [selection, setSelection] = useState<AdminPropertySubmission | null>(null);
  const query = useQuery({
    queryKey: ["admin", "properties", "PENDING_VERIFICATION"],
    queryFn: () => getAdminPropertySubmissions(),
    refetchInterval: 30_000,
  });
  const staffQuery = useQuery({
    queryKey: ["admin", "staff", "moderation-assignees"],
    queryFn: getInternalStaff,
    staleTime: 30_000,
  });
  const list = useMemo(
    () => (query.data?.items ?? []).filter((item) => type === "Tous" || item.type === type),
    [query.data?.items, type],
  );

  return (
    <>
      <PageHeader
        titre="Annonces à valider"
        code="ADM-003 · MGT-003"
        description="Toute annonce déposée arrive ici avant publication."
        actions={
          <>
            <Pastille ton="rouge">{query.data?.total ?? 0} en attente</Pastille>
            <Button
              size="sm"
              variant="outline"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw className={query.isFetching ? "size-3.5 animate-spin" : "size-3.5"} />{" "}
              Actualiser
            </Button>
          </>
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-2 text-[12px]">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Filter className="size-3.5" /> Type
        </span>
        {["Tous", ...Object.keys(typeLabels)].map((value) => (
          <button
            key={value}
            onClick={() => setType(value)}
            className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${type === value ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"}`}
          >
            {value === "Tous" ? value : typeLabels[value]}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <Panneau className="p-8 text-center text-sm text-muted-foreground">
          Chargement de la file de modération…
        </Panneau>
      ) : null}
      {query.error ? (
        <Panneau className="border-destructive/30 p-6 text-center text-sm text-destructive">
          Impossible de charger les annonces. Vérifiez votre session administrateur.
        </Panneau>
      ) : null}
      {!query.isLoading && !query.error ? (
        <Tableau>
          <thead>
            <tr>
              <Th>Photo</Th>
              <Th>Annonce</Th>
              <Th>Annonceur</Th>
              <Th>Soumise le</Th>
              <Th>Complétude</Th>
              <Th>Validateur CRM</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {list.map((property) => {
              const hours = Math.max(
                0,
                Math.round((Date.now() - new Date(property.createdAt).getTime()) / 3_600_000),
              );
              const completeness = getCompleteness(property);
              return (
                <tr
                  key={property.id}
                  onClick={() => setSelection(property)}
                  className="cursor-pointer hover:bg-secondary/60"
                >
                  <Td>
                    <MediaPreview
                      type={property.media[0]?.type}
                      url={property.media[0]?.url ?? "/favicon.svg"}
                      alt=""
                      className="size-11 rounded-md border object-cover"
                    />
                  </Td>
                  <Td>
                    <span className="block font-semibold">{property.title}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {property.reference} · {typeLabels[property.type] ?? property.type} ·{" "}
                      {property.commune ??
                        property.city ??
                        property.province ??
                        "Localisation inconnue"}
                    </span>
                  </Td>
                  <Td>
                    <span className="block">{advertiser(property)}</span>
                    <Pastille ton={property.agency ? "info" : "neutre"}>
                      {property.agency ? "Agence" : "Particulier"}
                    </Pastille>
                  </Td>
                  <Td>
                    <span className="block whitespace-nowrap">
                      {new Intl.DateTimeFormat("fr-FR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(property.createdAt))}
                    </span>
                    <Pastille ton={hours > 48 ? "rouge" : hours > 24 ? "orange" : "vert"}>
                      {hours} h d'attente
                    </Pastille>
                  </Td>
                  <Td>
                    <span className="font-semibold">{completeness} %</span>
                  </Td>
                  <Td onClick={() => setSelection(property)}>
                    <select
                      className="h-8 max-w-44 rounded-md border border-border bg-background px-2 text-xs"
                      value={property.moderationAssignee?.id ?? ""}
                      onClick={(event) => event.stopPropagation()}
                      onChange={async (event) => {
                        try {
                          await assignAdminPropertyModeration(
                            property.id,
                            event.target.value || null,
                          );
                          await query.refetch();
                          toast.success(
                            event.target.value ? "Annonce affectée" : "Affectation retirée",
                          );
                        } catch (error) {
                          toast.error(
                            error instanceof Error ? error.message : "Affectation impossible",
                          );
                        }
                      }}
                    >
                      <option value="">Non affectée</option>
                      {(staffQuery.data?.members ?? [])
                        .filter(
                          (member) =>
                            member.status === "ACTIVE" &&
                            ["MANAGER", "MODERATOR", "ADMIN", "SUPER_ADMIN"].includes(
                              member.internalRole,
                            ),
                        )
                        .map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </option>
                        ))}
                    </select>
                  </Td>
                  <Td className="text-right font-semibold text-primary">Examiner</Td>
                </tr>
              );
            })}
            {!list.length ? (
              <tr>
                <Td className="py-10 text-center text-muted-foreground" colSpan={7}>
                  Aucune annonce en attente.
                </Td>
              </tr>
            ) : null}
          </tbody>
        </Tableau>
      ) : null}

      <ModerationPanel property={selection} onClose={() => setSelection(null)} />
    </>
  );
}

function ModerationPanel({
  property,
  onClose,
}: {
  property: AdminPropertySubmission | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"none" | "correction" | "reject">("none");
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [downloadingDocumentId, setDownloadingDocumentId] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (payload: {
      status: "PUBLISHED" | "CORRECTION_REQUESTED" | "REJECTED";
      reason?: string;
    }) => moderateAdminProperty(property!.id, payload),
    onSuccess: async (_, payload) => {
      toast.success(
        payload.status === "PUBLISHED"
          ? "Annonce approuvée et publiée"
          : payload.status === "CORRECTION_REQUESTED"
            ? "Correction demandée à l'annonceur"
            : "Annonce rejetée",
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "properties"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      ]);
      reset();
      onClose();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Action impossible"),
  });
  const reset = () => {
    setMode("none");
    setReason("");
    setChecked([]);
  };
  if (!property) return null;

  const submitDecision = (status: "PUBLISHED" | "CORRECTION_REQUESTED" | "REJECTED") => {
    if (status !== "PUBLISHED" && !reason.trim()) return;
    mutation.mutate({ status, reason: reason.trim() || undefined });
  };

  const downloadDocument = async (documentId: string) => {
    setDownloadingDocumentId(documentId);
    try {
      const { url } = await getPropertyDocumentDownloadUrl(property.id, documentId);
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Telechargement impossible");
    } finally {
      setDownloadingDocumentId(null);
    }
  };

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) {
          reset();
          onClose();
        }
      }}
    >
      <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-2xl">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle>{property.title}</SheetTitle>
          <p className="text-xs text-muted-foreground">
            {property.reference} · {advertiser(property)}
          </p>
        </SheetHeader>
        <div className="space-y-5 px-5 py-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {property.media.map((media) => (
              <MediaPreview
                key={media.id}
                type={media.type}
                url={media.url}
                alt=""
                className="aspect-[4/3] w-full rounded-lg border object-cover"
              />
            ))}
          </div>
          <Panneau className="grid grid-cols-2 gap-3 p-3 text-sm">
            <Field label="Type" value={typeLabels[property.type] ?? property.type} />
            <Field
              label="Transaction"
              value={transactionLabels[property.transactionType] ?? property.transactionType}
            />
            <Field
              label="Nom du bâtiment / résidence"
              value={property.buildingName || "Non renseigné"}
            />
            <Field
              label="Prix"
              value={`${property.hidePrice ? "Masqué au public · " : ""}${formatPropertyPrice(property, "fr", true)}${property.pricePeriod ? ` · ${property.pricePeriod}` : ""}${property.negotiable ? " · négociable" : ""}`}
            />
            <Field label="Surface habitable" value={formatArea(property.surfaceArea)} />
            <Field label="Surface du terrain" value={formatArea(property.landArea)} />
            <Field label="Chambres" value={formatOptional(property.bedrooms)} />
            <Field label="Salles de bain" value={formatOptional(property.bathrooms)} />
            <Field label="Année de construction" value={formatOptional(property.yearBuilt)} />
            <Field label="État du bien" value={property.condition || "Non renseigné"} />
            <Field
              label="Disponible immédiatement"
              value={formatBoolean(property.availableImmediately)}
            />
            <Field label="Visite virtuelle" value={formatBoolean(property.virtualTour)} />
            <Field label="Classe énergie" value={property.energyClass || "Non renseignée"} />
            <Field label="Classe GES" value={property.gesClass || "Non renseignée"} />
            <Field label="Province" value={property.province || "Non renseignée"} />
            <Field label="Ville" value={property.city || "Non renseignée"} />
            <Field label="Commune" value={property.commune || "Non renseignée"} />
            <Field label="Quartier / zone" value={property.neighborhood || "Non renseigné"} />
            <Field label="Adresse / avenue" value={property.avenue || "Non renseignée"} />
            <Field label="Repère" value={property.landmark || "Non renseigné"} />
            <Field
              label="Coordonnées GPS"
              value={
                property.latitude != null && property.longitude != null
                  ? `${property.latitude}, ${property.longitude}`
                  : "Non renseignées"
              }
            />
            <Field
              label="Position exacte autorisée"
              value={formatBoolean(property.exactLocationConsent)}
            />
            <Field label="Documents fournis" value={String(property.documents.length)} />
          </Panneau>
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">
              Prestations et équipements
            </h3>
            <p className="text-sm">
              {property.amenities.length
                ? property.amenities.join(", ")
                : "Aucune prestation renseignée"}
            </p>
          </section>
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">Description</h3>
            <p className="whitespace-pre-wrap text-sm">
              {property.description || "Aucune description"}
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase text-muted-foreground">
              Autorisation de commercialisation
            </h3>
            {property.submissionAuthorization ? (
              <>
                <Panneau className="grid grid-cols-2 gap-3 p-3 text-sm">
                  <Field
                    label="Nom du partenaire"
                    value={property.submissionAuthorization.fullName}
                  />
                  <Field
                    label="Agence / société"
                    value={property.submissionAuthorization.agencyName || "Non renseignée"}
                  />
                  <Field
                    label="Téléphone / WhatsApp"
                    value={property.submissionAuthorization.phone}
                  />
                  <Field label="E-mail" value={property.submissionAuthorization.email} />
                  <Field
                    label="Rôle"
                    value={
                      roleLabels[property.submissionAuthorization.role] ??
                      property.submissionAuthorization.role
                    }
                  />
                  <Field
                    label="Nom du bâtiment publiable"
                    value={formatBoolean(
                      property.submissionAuthorization.publicBuildingNameAllowed,
                    )}
                  />
                  <Field
                    label="Visibilité de l’adresse"
                    value={
                      addressVisibilityLabels[property.submissionAuthorization.addressVisibility] ??
                      property.submissionAuthorization.addressVisibility
                    }
                  />
                  <Field
                    label="Déclaration acceptée"
                    value={property.submissionAuthorization.declarationAccepted ? "Oui" : "Non"}
                  />
                  <Field
                    label="Version de la déclaration"
                    value={property.submissionAuthorization.declarationVersion}
                  />
                  <Field
                    label="Acceptée le"
                    value={new Intl.DateTimeFormat("fr-FR", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(property.submissionAuthorization.acceptedAt))}
                  />
                </Panneau>
                <div>
                  <p className="mb-1 text-xs font-semibold text-muted-foreground">
                    Canaux autorisés
                  </p>
                  {property.submissionAuthorization.marketingChannels.length ? (
                    <ul className="list-inside list-disc space-y-1 text-sm">
                      {property.submissionAuthorization.marketingChannels.map((channel) => (
                        <li key={channel}>{channelLabels[channel] ?? channel}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm">Aucun canal sélectionné</p>
                  )}
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold text-muted-foreground">
                    Déclaration et autorisation acceptées
                  </p>
                  <ol className="list-inside list-decimal space-y-1 text-sm">
                    {AUTHORIZATION_DECLARATION.map((clause) => (
                      <li key={clause}>{clause}</li>
                    ))}
                  </ol>
                </div>
              </>
            ) : (
              <Panneau className="p-3 text-sm text-destructive">
                Aucune autorisation de commercialisation n’est enregistrée pour cette demande.
              </Panneau>
            )}
          </section>
          <section>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="text-xs font-bold uppercase text-muted-foreground">Documents</h3>
              <span className="text-xs text-muted-foreground">{property.documents.length}</span>
            </div>
            {property.documents.length ? (
              <div className="divide-y rounded-md border">
                {property.documents.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-3 px-3 py-2.5">
                    <FileText className="size-5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-sm font-semibold"
                        title={documentName(item, index)}
                      >
                        {documentName(item, index)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {documentTypeLabels[item.type] ?? item.type}
                        {item.uploadedAt
                          ? ` · ${new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(item.uploadedAt))}`
                          : ""}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={downloadingDocumentId === item.id}
                      onClick={() => void downloadDocument(item.id)}
                    >
                      {downloadingDocumentId === item.id ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Download className="size-4" />
                      )}
                      Telecharger
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-md border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">
                Aucun document fourni
              </div>
            )}
          </section>
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase text-muted-foreground">Checklist</h3>
            <div className="space-y-2">
              {checklist.map((item) => (
                <label key={item} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={checked.includes(item)}
                    onCheckedChange={() =>
                      setChecked((current) =>
                        current.includes(item)
                          ? current.filter((value) => value !== item)
                          : [...current, item],
                      )
                    }
                  />
                  {item}
                </label>
              ))}
            </div>
          </section>
          {mode !== "none" ? (
            <Panneau className="space-y-3 p-3">
              <p className="text-sm font-bold">
                {mode === "correction"
                  ? "Indiquez les corrections demandées"
                  : "Indiquez le motif du rejet"}
              </p>
              <Textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Ce message sera communiqué à l'annonceur…"
              />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setMode("none")}>
                  Annuler
                </Button>
                <Button
                  variant={mode === "reject" ? "destructive" : "default"}
                  disabled={!reason.trim() || mutation.isPending}
                  onClick={() =>
                    submitDecision(mode === "reject" ? "REJECTED" : "CORRECTION_REQUESTED")
                  }
                >
                  Confirmer
                </Button>
              </div>
            </Panneau>
          ) : null}
        </div>
        <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-card px-5 py-3">
          <Button
            className="bg-success text-success-foreground hover:bg-success/90"
            disabled={mutation.isPending}
            onClick={() => submitDecision("PUBLISHED")}
          >
            <Check className="size-4" /> Approuver et publier
          </Button>
          <Button
            className="bg-warning text-warning-foreground hover:bg-warning/90"
            disabled={mutation.isPending}
            onClick={() => {
              setReason("");
              setMode("correction");
            }}
          >
            <FileWarning className="size-4" /> Demander correction
          </Button>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => {
              setReason("");
              setMode("reject");
            }}
          >
            <X className="size-4" /> Rejeter
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function advertiser(property: AdminPropertySubmission) {
  if (property.agency) return property.agency.name;
  const user = property.owner?.user ?? property.agent?.user;
  return user ? `${user.firstName} ${user.lastName}` : "Annonceur inconnu";
}
function getCompleteness(property: AdminPropertySubmission) {
  const values = [
    property.title,
    property.description,
    property.type,
    property.transactionType,
    Number(property.price) > 0,
    property.city || property.province,
    property.media.length > 0,
  ];
  return Math.round((values.filter(Boolean).length / values.length) * 100);
}

function formatOptional(value: string | number | null | undefined) {
  return value == null || value === "" ? "Non renseigné" : String(value);
}

function formatArea(value: number | string | null | undefined) {
  return value == null ? "Non renseignée" : `${Number(value).toLocaleString("fr-FR")} m²`;
}

function formatBoolean(value: boolean | null | undefined) {
  return value == null ? "Non renseigné" : value ? "Oui" : "Non";
}

const documentTypeLabels: Record<string, string> = {
  TITLE: "Titre de propriete",
  CONTRACT: "Contrat",
  PROXY: "Procuration",
  OTHER: "Document",
};

function documentName(document: AdminPropertySubmission["documents"][number], index: number) {
  if (document.name?.trim()) return document.name.trim();
  if (document.storageKey) {
    const storedName = document.storageKey.split("/").pop();
    if (storedName) return storedName.replace(/^[0-9a-f]{8}-[0-9a-f-]{27}-/i, "");
  }
  try {
    const pathname = new URL(document.url, window.location.origin).pathname;
    const urlName = decodeURIComponent(pathname.split("/").pop() ?? "");
    if (urlName && urlName !== "download") return urlName;
  } catch {
    // Fall back to a stable label for malformed legacy URLs.
  }
  return `Document ${index + 1}`;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
