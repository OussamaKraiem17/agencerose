import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, FilePenLine, Plus } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/app-context";
import {
  DEFAULT_LISTING_DRAFT,
  STEPS,
  ENERGY_CLASSES,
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
  ensureOwnerProfile,
  getMyPropertyDrafts,
  getPropertyById,
  getPropertySubmissionAuthorization,
  refreshAuthSession,
  removePropertyDocument,
  removePropertyMediaByUrl,
  submitPropertyForVerification,
  savePropertySubmissionAuthorization,
  uploadPropertyPhotos,
  uploadPropertyDocument,
  updateProperty,
  type PropertyDraftDetails,
  type PropertySubmissionAuthorizationPayload,
  type PropertyDraftPayload,
} from "@/lib/api";
import { StepSidebar } from "@/components/listing/StepSidebar";
import { StepHeader } from "@/components/listing/StepHeader";
import { StepNavigation } from "@/components/listing/StepNavigation";
import { SuccessScreen } from "@/components/listing/SuccessScreen";
import { StepType } from "@/components/listing/steps/StepType";
import { StepAdresse } from "@/components/listing/steps/StepAdresse";
import { StepCaracteristiques } from "@/components/listing/steps/StepCaracteristiques";
import { StepEnergie } from "@/components/listing/steps/StepEnergie";
import { StepPhotos } from "@/components/listing/steps/StepPhotos";
import { StepDescription } from "@/components/listing/steps/StepDescription";
import { StepPrix } from "@/components/listing/steps/StepPrix";
import { StepContact } from "@/components/listing/steps/StepContact";
import { StepAuthorization } from "@/components/listing/steps/StepAuthorization";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageSwitch } from "@/components/layout/language-switch";
import { useI18n } from "@/i18n";

export const Route = createFileRoute("/deposer-une-annonce")({
  validateSearch: (search: Record<string, unknown>) => ({
    propertyId: typeof search["propertyId"] === "string" ? search["propertyId"] : undefined,
    mode: search["mode"] === "resume" || search["mode"] === "new" ? search["mode"] : undefined,
  }),
  head: () => ({ meta: [{ title: "Deposer une annonce immobiliere - AgenceRose" }] }),
  component: DeposerUneAnnonce,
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

const DRAFT_PROPERTY_TYPE_MAP: Record<string, string> = {
  APARTMENT: "appartement",
  HOUSE: "maison",
  VILLA: "villa",
  LAND: "terrain",
  OFFICE: "bureau",
  COMMERCIAL: "local",
  LOT: "parking",
  OTHER: "immeuble",
};

const ENVIRONMENT_FEATURES = ["transports", "schools", "shops", "greenSpaces"] as const;
const SUBMISSION_ROLES = [
  "REALTOR",
  "COMMISSIONNAIRE",
  "AGENCY",
  "OWNER_REPRESENTATIVE",
  "OTHER",
] as const;
const MARKETING_CHANNELS = [
  "WEBSITE",
  "SOCIAL_MEDIA",
  "DIGITAL_ADVERTISING",
  "PROPERTY_PORTALS",
  "WHATSAPP",
  "CLIENT_BROCHURES",
] as const;
const ADDRESS_VISIBILITIES = ["FULL_ADDRESS", "NEIGHBORHOOD_ONLY", "CONFIDENTIAL"] as const;

function energyClass(value: unknown) {
  return ENERGY_CLASSES.includes(value as (typeof ENERGY_CLASSES)[number])
    ? (value as (typeof ENERGY_CLASSES)[number])
    : "D";
}

type PropertyDraftDocument = NonNullable<PropertyDraftDetails["documents"]>[number];

function documentName(document: PropertyDraftDocument, index: number) {
  if (document.name?.trim()) return document.name.trim();
  if (document.storageKey) {
    const storedName = String(document.storageKey).split("/").pop();
    if (storedName) return storedName.replace(/^[0-9a-f]{8}-[0-9a-f-]{27}-/i, "");
  }
  return `Document ${index + 1}`;
}

function fromPropertyDraft(
  property: PropertyDraftDetails,
  savedAuthorization?: PropertySubmissionAuthorizationPayload | null,
): ListingDraft {
  const storedAmenities = Array.isArray(property.amenities) ? property.amenities : [];
  const features = Object.fromEntries(
    ENVIRONMENT_FEATURES.map((name) => [name, storedAmenities.includes(name)]),
  );

  return {
    ...DEFAULT_LISTING_DRAFT,
    transaction: String(property.transactionType).startsWith("RENTAL") ? "location" : "vente",
    propertyType: property.type
      ? (DRAFT_PROPERTY_TYPE_MAP[property.type] ?? "immeuble")
      : "immeuble",
    buildingName: property.buildingName ?? "",
    province: property.province ?? "",
    city: property.city ?? "",
    commune: property.commune ?? "",
    neighborhood: property.neighborhood ?? "",
    avenue: property.avenue ?? "",
    latitude: property.latitude == null ? undefined : Number(property.latitude),
    longitude: property.longitude == null ? undefined : Number(property.longitude),
    surfaceArea: property.surfaceArea == null ? undefined : Number(property.surfaceArea),
    bedrooms: property.bedrooms ?? undefined,
    bathrooms: property.bathrooms ?? undefined,
    yearBuilt: property.yearBuilt ?? undefined,
    amenities: storedAmenities.filter(
      (item: string) => !ENVIRONMENT_FEATURES.some((feature) => feature === item),
    ),
    energy: energyClass(property.energyClass),
    ges: energyClass(property.gesClass),
    title: property.title === "Brouillon immobilier" ? "" : (property.title ?? ""),
    description: property.description ?? "",
    highlights: "",
    features,
    price: Number(property.price) === 1 ? undefined : Number(property.price),
    priceType: property.priceType ?? "FIXED",
    priceMin: property.priceMin == null ? undefined : Number(property.priceMin),
    priceMax: property.priceMax == null ? undefined : Number(property.priceMax),
    negotiable: Boolean(property.negotiable),
    virtualTour: Boolean(property.virtualTour),
    availableImmediately: Boolean(property.availableImmediately),
    hidePrice: Boolean(property.hidePrice),
    contactPhone: property.contactPhone ?? "",
    contactWhatsapp: property.contactWhatsapp ?? "",
    contactEmail: property.contactEmail ?? "",
    photoUrls:
      property.media?.flatMap((item) => (item.type === "PHOTO" && item.url ? [item.url] : [])) ??
      [],
    videoUrls:
      property.media?.flatMap((item) => (item.type === "VIDEO" && item.url ? [item.url] : [])) ??
      [],
    submissionAuthorization: savedAuthorization
      ? {
          fullName: savedAuthorization.fullName,
          agencyName: savedAuthorization.agencyName ?? "",
          phone: savedAuthorization.phone,
          email: savedAuthorization.email,
          role: SUBMISSION_ROLES.includes(savedAuthorization.role)
            ? savedAuthorization.role
            : "OTHER",
          marketingChannels: savedAuthorization.marketingChannels.filter((channel) =>
            MARKETING_CHANNELS.includes(channel),
          ),
          publicBuildingNameAllowed: savedAuthorization.publicBuildingNameAllowed,
          addressVisibility: ADDRESS_VISIBILITIES.includes(savedAuthorization.addressVisibility)
            ? savedAuthorization.addressVisibility
            : "NEIGHBORHOOD_ONLY",
          declarationAccepted: savedAuthorization.declarationAccepted,
        }
      : DEFAULT_LISTING_DRAFT.submissionAuthorization,
    documents:
      property.documents?.flatMap((item, index) =>
        item.url
          ? [
              {
                ...(item.id ? { id: item.id } : {}),
                name: documentName(item, index),
                url: item.url,
              },
            ]
          : [],
      ) ?? [],
  };
}

function toPayload(draft: ListingDraft): PropertyDraftPayload {
  const characteristics = sanitizePropertyCharacteristics(draft);
  const environmentAmenities = Object.entries(draft.features)
    .filter(([, enabled]) => enabled)
    .map(([name]) => name);
  const description = [draft.description.trim(), draft.highlights.trim()]
    .filter(Boolean)
    .join("\n\n");

  return {
    reference: `DRAFT-${Date.now()}`,
    title: draft.title.trim() || "Brouillon immobilier",
    ...(description ? { description } : {}),
    buildingName: draft.buildingName.trim() || null,
    type: PROPERTY_TYPE_MAP[draft.propertyType] ?? "OTHER",
    transactionType: draft.transaction === "location" ? "RENTAL_LONG" : "SALE",
    ...getListingPricePayload(draft),
    ...(draft.transaction === "location" ? { pricePeriod: "monthly" } : {}),
    negotiable: Boolean(draft.negotiable),
    virtualTour: Boolean(draft.virtualTour),
    availableImmediately: Boolean(draft.availableImmediately),
    hidePrice: Boolean(draft.hidePrice),
    energyClass: getPropertyCharacteristics(draft.propertyType).hasEnergyReport
      ? draft.energy
      : null,
    gesClass: getPropertyCharacteristics(draft.propertyType).hasEnergyReport ? draft.ges : null,
    currency: "USD",
    ...(characteristics.surfaceArea !== undefined
      ? { surfaceArea: characteristics.surfaceArea }
      : {}),
    ...(characteristics.bedrooms !== undefined ? { bedrooms: characteristics.bedrooms } : {}),
    ...(characteristics.bathrooms !== undefined ? { bathrooms: characteristics.bathrooms } : {}),
    ...(characteristics.yearBuilt !== undefined ? { yearBuilt: characteristics.yearBuilt } : {}),
    amenities: [...new Set([...characteristics.amenities, ...environmentAmenities])],
    ...(draft.province ? { province: draft.province } : {}),
    ...(draft.city ? { city: draft.city } : {}),
    ...(draft.commune ? { commune: draft.commune } : {}),
    ...(draft.neighborhood ? { neighborhood: draft.neighborhood } : {}),
    ...(draft.avenue ? { avenue: draft.avenue } : {}),
    ...(draft.latitude !== undefined ? { latitude: draft.latitude } : {}),
    ...(draft.longitude !== undefined ? { longitude: draft.longitude } : {}),
    exactLocationConsent: draft.submissionAuthorization.addressVisibility === "FULL_ADDRESS",
  };
}

function DeposerUneAnnonce() {
  const { propertyId: requestedPropertyId, mode } = Route.useSearch();
  const { user, openAuth } = useApp();
  const { t } = useI18n();
  const navigate = useNavigate();
  const isInternalUser = Boolean(user?.isInternal);
  const isAdmin = user?.internalRole === "ADMIN" || user?.internalRole === "SUPER_ADMIN";
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<string>("PENDING_VERIFICATION");
  const [draft, setDraft] = useState<ListingDraft>(DEFAULT_LISTING_DRAFT);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(true);
  const [draftLoadError, setDraftLoadError] = useState<string | null>(null);
  const [draftLoadNonce, setDraftLoadNonce] = useState(0);
  const syncedMedia = useRef(new Set<string>());

  useEffect(() => {
    if (!user) openAuth("login");
  }, [user, openAuth]);

  useEffect(() => {
    if (!user?.isInternal) return;
    void navigate({ to: isAdmin ? "/admin" : "/crm/publier-bien", replace: true });
  }, [isAdmin, navigate, user]);

  useEffect(() => {
    if (!user || user.isInternal) {
      setIsLoadingDraft(false);
      return;
    }

    let cancelled = false;
    setIsLoadingDraft(true);
    setDraftLoadError(null);
    setPropertyId(null);
    setCurrent(0);
    setDone(false);

    const propertyRequest = requestedPropertyId
      ? getPropertyById(requestedPropertyId).then((property) => {
          if (!property.status || !["DRAFT", "CORRECTION_REQUESTED"].includes(property.status)) {
            throw new Error("Cette annonce n'est pas disponible pour modification.");
          }
          return property;
        })
      : mode === "resume"
        ? getMyPropertyDrafts().then((drafts) => drafts[0])
        : Promise.resolve(undefined);

    void propertyRequest
      .then((latest) => {
        if (cancelled) return;
        if (!latest) {
          setDraft({
            ...DEFAULT_LISTING_DRAFT,
            submissionAuthorization: {
              ...DEFAULT_LISTING_DRAFT.submissionAuthorization,
              fullName: user.name,
              email: user.email,
            },
          });
          syncedMedia.current = new Set();
          return;
        }

        return getPropertySubmissionAuthorization(latest.id).then((savedAuthorization) => {
          if (cancelled) return;
          const restored = fromPropertyDraft(latest, savedAuthorization);
          setDraft(restored);
          setPropertyId(latest.id);
          syncedMedia.current = new Set([...restored.photoUrls, ...restored.videoUrls]);
          if (latest.status === "CORRECTION_REQUESTED") {
            const correction = latest.statusHistory?.find(
              (entry: { toStatus?: string }) => entry.toStatus === "CORRECTION_REQUESTED",
            );
            toast.warning(
              correction?.reason
                ? `${t("Correction demandée:")} ${correction.reason}`
                : t("L'administrateur a demandé des corrections sur cette annonce."),
              { duration: 10_000 },
            );
          } else {
            toast.info(t("Brouillon restauré"));
          }
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setDraftLoadError(
          error instanceof Error ? error.message : t("Impossible de charger le brouillon"),
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingDraft(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, draftLoadNonce, requestedPropertyId, mode, t]);

  const mergeDraft = (next: Partial<ListingDraft>) =>
    setDraft((previous) => {
      const merged = { ...previous, ...next };
      const invalidatesAuthorization =
        previous.submissionAuthorization.declarationAccepted &&
        Object.keys(next).some((field) => field !== "submissionAuthorization");
      if (invalidatesAuthorization) {
        merged.submissionAuthorization = {
          ...merged.submissionAuthorization,
          declarationAccepted: false,
        };
      }
      return next.propertyType ? { ...merged, ...sanitizePropertyCharacteristics(merged) } : merged;
    });
  const steps = getPropertyCharacteristics(draft.propertyType).hasEnergyReport
    ? STEPS
    : STEPS.filter((item) => item.id !== "energie");
  const step = steps[current]!;

  const goTo = (index: number) => {
    setDone(false);
    setCurrent(Math.min(Math.max(index, 0), steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const syncAssets = async (id: string) => {
    for (const url of draft.photoUrls) {
      if (syncedMedia.current.has(url)) continue;
      await addPropertyMedia(id, url);
      syncedMedia.current.add(url);
    }
    for (const url of draft.videoUrls) {
      if (syncedMedia.current.has(url)) continue;
      await addPropertyMedia(id, url, "VIDEO");
      syncedMedia.current.add(url);
    }
  };

  const saveDraft = async (notify = true) => {
    if (isLoadingDraft || draftLoadError) {
      toast.error(t("Le brouillon existant doit etre charge avant l'enregistrement"));
      return null;
    }
    if (isSaving) return propertyId;
    setIsSaving(true);
    try {
      const payload = toPayload(draft);
      let id = propertyId;
      if (!id) {
        await ensureOwnerProfile();
        await refreshAuthSession();
        const created = await createProperty(payload);
        id = created.id as string;
        setPropertyId(id);
      } else {
        await updateProperty(id, payload);
      }
      await syncAssets(id);
      if (notify) toast.success(t("Brouillon enregistre"));
      return id;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("Impossible d'enregistrer le brouillon");
      toast.error(message);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const next = async () => {
    const issues = getListingValidationIssues(draft, {
      requireContact: true,
      requireAuthorization: step.id === "autorisation",
    });
    const issue =
      current === steps.length - 1 ? issues[0] : issues.find((item) => item.stepId === step.id);
    if (issue) {
      toast.error(t(issue.message));
      const issueIndex = steps.findIndex((item) => item.id === issue.stepId);
      if (issueIndex >= 0 && issueIndex !== current) goTo(issueIndex);
      return;
    }

    const id = await saveDraft(false);
    if (!id) return;
    if (current === steps.length - 1) {
      try {
        const authorization = draft.submissionAuthorization;
        await savePropertySubmissionAuthorization(id, {
          ...authorization,
          agencyName: authorization.agencyName.trim() || null,
        });
        const submitted = await submitPropertyForVerification(id);
        setSubmittedStatus(submitted.status ?? "PENDING_VERIFICATION");
        window.sessionStorage.setItem("immo-rose:lastSubmittedPropertyId", id);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : t("Impossible d'envoyer l'annonce pour verification"),
        );
        return;
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    goTo(current + 1);
  };

  const uploadPhotos = async (files: File[]) => {
    const id = propertyId ?? (await saveDraft(false));
    if (!id) return;

    try {
      const uploaded = await uploadPropertyPhotos(id, files);
      const photos = uploaded.filter((item) => item.type === "PHOTO").map((item) => item.url);
      const videos = uploaded.filter((item) => item.type === "VIDEO").map((item) => item.url);
      uploaded.forEach((item) => syncedMedia.current.add(item.url));
      setDraft((previous) => ({
        ...previous,
        photoUrls: [...new Set([...previous.photoUrls, ...photos])],
        videoUrls: [...new Set([...previous.videoUrls, ...videos])],
        submissionAuthorization: {
          ...previous.submissionAuthorization,
          declarationAccepted: false,
        },
      }));
      toast.success(`${uploaded.length} ${t("fichier(s) ajouté(s)")}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Impossible d'envoyer les photos"));
      throw error;
    }
  };

  const removePhoto = async (url: string) => {
    try {
      if (propertyId && syncedMedia.current.has(url)) {
        await removePropertyMediaByUrl(propertyId, url);
        syncedMedia.current.delete(url);
      }
      setDraft((previous) => ({
        ...previous,
        photoUrls: previous.photoUrls.filter((item) => item !== url),
        videoUrls: previous.videoUrls.filter((item) => item !== url),
        submissionAuthorization: {
          ...previous.submissionAuthorization,
          declarationAccepted: false,
        },
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Impossible de supprimer la photo"));
      throw error;
    }
  };

  const uploadDocuments = async (files: File[]) => {
    const id = propertyId ?? (await saveDraft(false));
    if (!id) return;
    const results = await Promise.allSettled(files.map((file) => uploadPropertyDocument(id, file)));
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
      toast.error(
        `${failed} ${t("document(s) non envoyé(s)")}; ${uploaded.length} ${t("ajouté(s)")}.`,
      );
    } else {
      toast.success(`${uploaded.length} ${t("document(s) ajouté(s)")}`);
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
      toast.error(
        error instanceof Error ? error.message : t("Impossible de supprimer le document"),
      );
      throw error;
    }
  };

  const renderStep = () => {
    switch (step.id) {
      case "type":
        return (
          <StepType
            transaction={draft.transaction}
            propertyType={draft.propertyType}
            onChange={mergeDraft}
          />
        );
      case "adresse":
        return <StepAdresse {...draft} onChange={mergeDraft} />;
      case "caracteristiques":
        return <StepCaracteristiques {...draft} onChange={mergeDraft} />;
      case "energie":
        return <StepEnergie energy={draft.energy} ges={draft.ges} onChange={mergeDraft} />;
      case "photos":
        return (
          <StepPhotos
            photoUrls={draft.photoUrls}
            videoUrls={draft.videoUrls}
            allowVideos
            documents={draft.documents}
            onUploadPhotos={uploadPhotos}
            onRemovePhoto={removePhoto}
            onUploadDocuments={uploadDocuments}
            onRemoveDocument={removeDocument}
          />
        );
      case "description":
        return (
          <StepDescription
            title={draft.title}
            description={draft.description}
            highlights={draft.highlights}
            features={draft.features}
            onChange={mergeDraft}
          />
        );
      case "prix":
        return <StepPrix {...draft} onChange={mergeDraft} />;
      case "contact":
        return (
          <StepContact
            contactPhone={draft.contactPhone}
            contactWhatsapp={draft.contactWhatsapp}
            contactEmail={draft.contactEmail}
            onChange={mergeDraft}
          />
        );
      case "autorisation":
        return <StepAuthorization draft={draft} onChange={mergeDraft} />;
    }
  };

  if (!user || isInternalUser) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p>
          {isInternalUser
            ? t("Redirection vers votre espace de publication...")
            : t("Vous devez être connecté pour déposer une annonce.")}
        </p>
      </main>
    );
  }

  if (isLoadingDraft) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p>{t("Chargement de votre brouillon...")}</p>
      </main>
    );
  }

  if (draftLoadError) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md text-center">
          <p className="text-sm text-destructive">{draftLoadError}</p>
          <Button className="mt-4" onClick={() => setDraftLoadNonce((value) => value + 1)}>
            {t("Reessayer")}
          </Button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("Retour à l'accueil")}
          </Link>
          <div className="flex items-center gap-2">
            {!requestedPropertyId ? (
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/mes-annonces">
                  <FilePenLine className="size-4" />
                  {t("Reprendre un brouillon")}
                </Link>
              </Button>
            ) : null}
            <LanguageSwitch />
            <ThemeToggle />
            <span className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:inline-flex">
              <Plus className="h-4 w-4" />
              {t("Déposer une annonce")}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[260px_1fr] lg:py-12">
        <StepSidebar steps={steps} current={current} onSelect={goTo} />
        <div>
          <AnimatePresence mode="wait">
            {done ? (
              <SuccessScreen key="success" propertyId={propertyId!} status={submittedStatus} />
            ) : (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10"
              >
                <StepHeader
                  title={step.title}
                  description={step.description}
                  step={current + 1}
                  total={steps.length}
                />
                {renderStep()}
                <StepNavigation
                  onBack={() => goTo(current - 1)}
                  onNext={() => void next()}
                  onSaveDraft={() => void saveDraft()}
                  isFirst={current === 0}
                  isLast={current === steps.length - 1}
                  isSaving={isSaving}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
