import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileText,
  Home,
  ImageIcon,
  LoaderCircle,
  MapPin,
  Save,
  Send,
} from "lucide-react";
import { toast } from "sonner";

import { StepAdresse } from "@/components/listing/steps/StepAdresse";
import { StepCaracteristiques } from "@/components/listing/steps/StepCaracteristiques";
import { StepDescription } from "@/components/listing/steps/StepDescription";
import { StepEnergie } from "@/components/listing/steps/StepEnergie";
import { StepPhotos } from "@/components/listing/steps/StepPhotos";
import { StepPrix } from "@/components/listing/steps/StepPrix";
import { StepType } from "@/components/listing/steps/StepType";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_LISTING_DRAFT,
  getListingValidationIssues,
  getListingPricePayload,
  getPropertyCharacteristics,
  sanitizePropertyCharacteristics,
  type ListingDraft,
  type ListingDocument,
} from "@/data/listing";
import {
  addPropertyMedia,
  createProperty,
  removePropertyDocument,
  removePropertyMediaByUrl,
  submitPropertyForVerification,
  updateProperty,
  uploadPropertyPhotos,
  uploadPropertyDocument,
  type PropertyDraftPayload,
} from "@/lib/api";

export const Route = createFileRoute("/_agency/agence/nouvelle-annonce")({
  head: () => ({ meta: [{ title: "Nouvelle annonce agence - AgenceRose" }] }),
  component: NouvelleAnnonceAgence,
});

const PROPERTY_TYPE_MAP: Record<string, NonNullable<PropertyDraftPayload["type"]>> = {
  appartement: "APARTMENT",
  maison: "HOUSE",
  villa: "VILLA",
  studio: "APARTMENT",
  terrain: "LAND",
  local: "COMMERCIAL",
  bureau: "OFFICE",
  immeuble: "OTHER",
  parking: "LOT",
};

const ENVIRONMENT_FEATURES = ["transports", "schools", "shops", "greenSpaces"] as const;
const sections = [
  { id: "bien", label: "Bien", icon: Home },
  { id: "localisation", label: "Localisation", icon: MapPin },
  { id: "details", label: "Détails", icon: FileText },
  { id: "medias", label: "Médias", icon: ImageIcon },
] as const;

function buildPayload(draft: ListingDraft): PropertyDraftPayload {
  const characteristics = sanitizePropertyCharacteristics(draft);
  const environmentAmenities = Object.entries(draft.features)
    .filter(([, enabled]) => enabled)
    .map(([name]) => name);
  const description = [draft.description.trim(), draft.highlights.trim()]
    .filter(Boolean)
    .join("\n\n");

  return {
    reference: `AGENCY-${Date.now()}`,
    title: draft.title.trim() || "Brouillon immobilier",
    description: description || undefined,
    type: PROPERTY_TYPE_MAP[draft.propertyType] ?? "OTHER",
    transactionType: draft.transaction === "location" ? "RENTAL_LONG" : "SALE",
    ...getListingPricePayload(draft),
    pricePeriod: draft.transaction === "location" ? "monthly" : undefined,
    negotiable: Boolean(draft.negotiable),
    virtualTour: Boolean(draft.virtualTour),
    availableImmediately: Boolean(draft.availableImmediately),
    hidePrice: Boolean(draft.hidePrice),
    energyClass: getPropertyCharacteristics(draft.propertyType).hasEnergyReport
      ? draft.energy
      : null,
    gesClass: getPropertyCharacteristics(draft.propertyType).hasEnergyReport ? draft.ges : null,
    currency: "USD",
    surfaceArea: characteristics.surfaceArea,
    bedrooms: characteristics.bedrooms,
    bathrooms: characteristics.bathrooms,
    yearBuilt: characteristics.yearBuilt,
    amenities: [...new Set([...characteristics.amenities, ...environmentAmenities])],
    province: draft.province || undefined,
    city: draft.city || undefined,
    commune: draft.commune || undefined,
    neighborhood: draft.neighborhood || undefined,
    avenue: draft.avenue || undefined,
    landmark: draft.landmark || undefined,
    exactLocationConsent: false,
  };
}

function FormSection({
  id,
  number,
  title,
  description,
  children,
}: {
  id: string;
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-b border-border px-5 py-7 last:border-b-0 sm:px-8 sm:py-9"
    >
      <div className="mb-7 flex gap-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          {number}
        </span>
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function NouvelleAnnonceAgence() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<ListingDraft>(DEFAULT_LISTING_DRAFT);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const syncedPhotos = useRef(new Set<string>());

  const mergeDraft = (next: Partial<ListingDraft>) =>
    setDraft((previous) => {
      const merged = { ...previous, ...next };
      return next.propertyType ? { ...merged, ...sanitizePropertyCharacteristics(merged) } : merged;
    });

  const syncAssets = async (id: string) => {
    for (const url of draft.photoUrls) {
      if (syncedPhotos.current.has(url)) continue;
      await addPropertyMedia(id, url);
      syncedPhotos.current.add(url);
    }
  };

  const persistDraft = async () => {
    const payload = buildPayload(draft);
    let id = propertyId;
    if (id) {
      await updateProperty(id, payload);
    } else {
      const created = await createProperty(payload);
      id = created.id as string;
      setPropertyId(id);
    }
    await syncAssets(id);
    return id;
  };

  const saveDraft = async () => {
    if (isSaving || isPublishing) return;
    setIsSaving(true);
    try {
      await persistDraft();
      toast.success("Brouillon agence enregistré");
      void queryClient.invalidateQueries({ queryKey: ["agency", "properties"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'enregistrer le brouillon");
    } finally {
      setIsSaving(false);
    }
  };

  const publish = async () => {
    const issue = getListingValidationIssues(draft)[0];
    if (issue) {
      toast.error(issue.message);
      return;
    }

    setIsPublishing(true);
    try {
      const id = await persistDraft();
      const published = await submitPropertyForVerification(id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["agency", "properties"] }),
        queryClient.invalidateQueries({ queryKey: ["agency", "dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["agency", "context"] }),
      ]);
      toast.success(
        published.status === "PUBLISHED" ? "Annonce publiée" : "Annonce envoyée pour validation",
      );
      await navigate({ to: "/agence/annonces" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de publier l'annonce");
    } finally {
      setIsPublishing(false);
    }
  };

  const uploadPhotos = async (files: File[]) => {
    setIsSaving(true);
    try {
      const id = propertyId ?? (await persistDraft());
      const uploaded = await uploadPropertyPhotos(id, files);
      const urls = uploaded.map((item) => item.url);
      urls.forEach((url) => syncedPhotos.current.add(url));
      setDraft((previous) => ({
        ...previous,
        photoUrls: [...new Set([...previous.photoUrls, ...urls])],
      }));
      toast.success(`${urls.length} photo(s) ajoutée(s)`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer les photos");
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const removePhoto = async (url: string) => {
    try {
      if (propertyId && syncedPhotos.current.has(url)) {
        await removePropertyMediaByUrl(propertyId, url);
        syncedPhotos.current.delete(url);
      }
      setDraft((previous) => ({
        ...previous,
        photoUrls: previous.photoUrls.filter((item) => item !== url),
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la photo");
      throw error;
    }
  };

  const uploadDocuments = async (files: File[]) => {
    setIsSaving(true);
    try {
      const id = propertyId ?? (await persistDraft());
      const results = await Promise.allSettled(
        files.map((file) => uploadPropertyDocument(id, file)),
      );
      const uploaded = results.flatMap((result, index) =>
        result.status === "fulfilled"
          ? [
              {
                id: result.value.id,
                name: result.value.name || files[index]?.name || "Document",
                url: result.value.url,
              },
            ]
          : [],
      );
      const failed = results.length - uploaded.length;
      if (uploaded.length > 0) {
        setDraft((previous) => ({
          ...previous,
          documents: [...previous.documents, ...uploaded],
        }));
      }
      if (failed > 0) {
        toast.error(`${failed} document(s) non envoye(s); ${uploaded.length} ajoute(s).`);
      } else {
        toast.success(`${uploaded.length} document(s) ajoute(s)`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer les documents");
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const removeDocument = async (document: ListingDocument) => {
    try {
      if (propertyId && document.id) {
        await removePropertyDocument(propertyId, document.id);
      }
      setDraft((previous) => ({
        ...previous,
        documents: previous.documents.filter((item) =>
          document.id ? item.id !== document.id : item.url !== document.url,
        ),
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer le document");
      throw error;
    }
  };

  const busy = isSaving || isPublishing;
  return (
    <div className="mx-auto w-full max-w-7xl pb-24">
      <div className="mb-6 flex flex-wrap items-start gap-4">
        <div className="min-w-0">
          <Button asChild variant="ghost" size="sm" className="mb-2 -ml-3 text-muted-foreground">
            <Link to="/agence/annonces">
              <ArrowLeft className="size-4" /> Retour aux annonces
            </Link>
          </Button>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">Nouvelle annonce</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Renseignez la fiche complète du bien sur une seule page.
          </p>
        </div>
        <div className="ml-auto hidden items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm sm:flex">
          <Building2 className="size-4 text-primary" />
          <span className="font-medium">Publication par l'agence</span>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
        <form
          className="overflow-hidden rounded-xl border bg-card shadow-sm"
          onSubmit={(event) => {
            event.preventDefault();
            void publish();
          }}
        >
          <FormSection
            id="bien"
            number="1"
            title="Le bien"
            description="Choisissez le mandat et la catégorie du bien."
          >
            <StepType
              transaction={draft.transaction}
              propertyType={draft.propertyType}
              onChange={mergeDraft}
            />
          </FormSection>
          <FormSection
            id="localisation"
            number="2"
            title="Localisation"
            description="Précisez l'adresse utilisée pour présenter et géolocaliser le bien."
          >
            <StepAdresse {...draft} onChange={mergeDraft} />
          </FormSection>
          <FormSection
            id="details"
            number="3"
            title="Détails de l'annonce"
            description="Ajoutez les caractéristiques, le descriptif et les conditions commerciales."
          >
            <StepCaracteristiques {...draft} onChange={mergeDraft} />
            {getPropertyCharacteristics(draft.propertyType).hasEnergyReport && (
              <StepEnergie energy={draft.energy} ges={draft.ges} onChange={mergeDraft} />
            )}
            <StepDescription
              title={draft.title}
              description={draft.description}
              highlights={draft.highlights}
              features={draft.features}
              onChange={mergeDraft}
            />
            <StepPrix {...draft} onChange={mergeDraft} />
          </FormSection>
          <FormSection
            id="medias"
            number="4"
            title="Photos et documents"
            description="Présentez le bien avec des médias récents et les pièces utiles."
          >
            <StepPhotos
              photoUrls={draft.photoUrls}
              documents={draft.documents}
              onUploadPhotos={uploadPhotos}
              onRemovePhoto={removePhoto}
              onUploadDocuments={uploadDocuments}
              onRemoveDocument={removeDocument}
            />
          </FormSection>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-20">
          <nav
            className="rounded-xl border bg-card p-2 shadow-sm"
            aria-label="Sections du formulaire"
          >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <section.icon className="size-4" />
                <span>{section.label}</span>
              </a>
            ))}
          </nav>
          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
              <div>
                <p className="text-sm font-semibold">Publication agence</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  L'annonce sera rattachée à votre agence et publiée directement si le partenariat
                  est vérifié.
                </p>
              </div>
            </div>
          </div>
          <div className="hidden gap-2 lg:grid">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void saveDraft()}
            >
              {isSaving ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}{" "}
              Enregistrer
            </Button>
            <Button type="button" disabled={busy} onClick={() => void publish()}>
              {isPublishing ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}{" "}
              Publier l'annonce
            </Button>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            disabled={busy}
            onClick={() => void saveDraft()}
          >
            {isSaving ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}{" "}
            Brouillon
          </Button>
          <Button type="button" className="flex-1" disabled={busy} onClick={() => void publish()}>
            {isPublishing ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}{" "}
            Publier
          </Button>
        </div>
      </div>
    </div>
  );
}
