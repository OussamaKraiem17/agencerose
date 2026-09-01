import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/app-context";
import {
  DEFAULT_LISTING_DRAFT,
  STEPS,
  getPropertyCharacteristics,
  sanitizePropertyCharacteristics,
  type ListingDraft,
} from "@/data/listing";
import {
  addPropertyDocument,
  addPropertyMedia,
  createProperty,
  ensureOwnerProfile,
  getMyPropertyDrafts,
  getPropertyById,
  refreshAuthSession,
  removePropertyMediaByUrl,
  submitPropertyForVerification,
  uploadPropertyPhotos,
  uploadPropertyDocument,
  updateProperty,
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
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export const Route = createFileRoute("/deposer-une-annonce")({
  validateSearch: (search: Record<string, unknown>) => ({
    propertyId: typeof search.propertyId === "string" ? search.propertyId : undefined,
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

function fromPropertyDraft(property: any): ListingDraft {
  const storedAmenities = Array.isArray(property.amenities) ? property.amenities : [];
  const features = Object.fromEntries(
    ENVIRONMENT_FEATURES.map((name) => [name, storedAmenities.includes(name)]),
  );

  return {
    ...DEFAULT_LISTING_DRAFT,
    transaction: String(property.transactionType).startsWith("RENTAL") ? "location" : "vente",
    propertyType: DRAFT_PROPERTY_TYPE_MAP[property.type] ?? "immeuble",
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
      (item: string) => !ENVIRONMENT_FEATURES.includes(item as any),
    ),
    title: property.title === "Brouillon immobilier" ? "" : (property.title ?? ""),
    description: property.description ?? "",
    highlights: "",
    features,
    price: Number(property.price) === 1 ? undefined : Number(property.price),
    photoUrls: Array.isArray(property.media)
      ? property.media
          .filter((item: any) => item.type === "PHOTO" && item.url)
          .map((item: any) => item.url)
      : [],
    documentUrls: Array.isArray(property.documents)
      ? property.documents.filter((item: any) => item.url).map((item: any) => item.url)
      : [],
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
    description: description || undefined,
    type: PROPERTY_TYPE_MAP[draft.propertyType] ?? "OTHER",
    transactionType: draft.transaction === "location" ? "RENTAL_LONG" : "SALE",
    price: draft.price && draft.price > 0 ? draft.price : 1,
    pricePeriod: draft.transaction === "location" ? "monthly" : undefined,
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
    latitude: draft.latitude,
    longitude: draft.longitude,
    exactLocationConsent: false,
  };
}

function DeposerUneAnnonce() {
  const { propertyId: requestedPropertyId } = Route.useSearch();
  const { user, openAuth } = useApp();
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<string>("PENDING_VERIFICATION");
  const [draft, setDraft] = useState<ListingDraft>(DEFAULT_LISTING_DRAFT);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(true);
  const [draftLoadError, setDraftLoadError] = useState<string | null>(null);
  const [draftLoadNonce, setDraftLoadNonce] = useState(0);
  const syncedPhotos = useRef(new Set<string>());
  const syncedDocuments = useRef(new Set<string>());

  useEffect(() => {
    if (!user) openAuth("login");
  }, [user, openAuth]);

  useEffect(() => {
    if (!user) {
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
          if (!["DRAFT", "CORRECTION_REQUESTED"].includes(property.status)) {
            throw new Error("Cette annonce n'est pas disponible pour modification.");
          }
          return property;
        })
      : getMyPropertyDrafts().then((drafts) => drafts[0]);

    void propertyRequest
      .then((latest) => {
        if (cancelled) return;
        if (!latest) {
          setDraft(DEFAULT_LISTING_DRAFT);
          syncedPhotos.current = new Set();
          syncedDocuments.current = new Set();
          return;
        }

        const restored = fromPropertyDraft(latest);
        setDraft(restored);
        setPropertyId(latest.id);
        syncedPhotos.current = new Set(restored.photoUrls);
        syncedDocuments.current = new Set(restored.documentUrls);
        if (latest.status === "CORRECTION_REQUESTED") {
          const correction = latest.statusHistory?.find(
            (entry: { toStatus?: string }) => entry.toStatus === "CORRECTION_REQUESTED",
          );
          toast.warning(
            correction?.reason
              ? `Correction demandée : ${correction.reason}`
              : "L'administrateur a demandé des corrections sur cette annonce.",
            { duration: 10_000 },
          );
        } else {
          toast.info("Brouillon restauré");
        }
      })
      .catch((error) => {
        if (cancelled) return;
        setDraftLoadError(
          error instanceof Error ? error.message : "Impossible de charger le brouillon",
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingDraft(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, draftLoadNonce, requestedPropertyId]);

  const mergeDraft = (next: Partial<ListingDraft>) =>
    setDraft((previous) => {
      const merged = { ...previous, ...next };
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
      if (syncedPhotos.current.has(url)) continue;
      await addPropertyMedia(id, url);
      syncedPhotos.current.add(url);
    }
    for (const url of draft.documentUrls) {
      if (syncedDocuments.current.has(url)) continue;
      await addPropertyDocument(id, url);
      syncedDocuments.current.add(url);
    }
  };

  const saveDraft = async (notify = true) => {
    if (isLoadingDraft || draftLoadError) {
      toast.error("Le brouillon existant doit etre charge avant l'enregistrement");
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
      if (notify) toast.success("Brouillon enregistre");
      return id;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Impossible d'enregistrer le brouillon";
      toast.error(message);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const next = async () => {
    const id = await saveDraft(false);
    if (!id) return;
    if (current === steps.length - 1) {
      try {
        const submitted = await submitPropertyForVerification(id);
        setSubmittedStatus(submitted.status ?? "PENDING_VERIFICATION");
        window.sessionStorage.setItem("immo-rose:lastSubmittedPropertyId", id);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Impossible d'envoyer l'annonce pour verification",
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
      const uploadedUrls = uploaded.map((item) => item.url);
      uploadedUrls.forEach((url) => syncedPhotos.current.add(url));
      setDraft((previous) => ({
        ...previous,
        photoUrls: [...new Set([...previous.photoUrls, ...uploadedUrls])],
      }));
      toast.success(`${uploadedUrls.length} photo(s) ajoutee(s)`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer les photos");
      throw error;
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
    const id = propertyId ?? (await saveDraft(false));
    if (!id) return;
    try {
      const uploaded = await Promise.all(files.map((file) => uploadPropertyDocument(id, file)));
      const urls = uploaded.map((item) => item.url);
      urls.forEach((url) => syncedDocuments.current.add(url));
      setDraft((previous) => ({
        ...previous,
        documentUrls: [...new Set([...previous.documentUrls, ...urls])],
      }));
      toast.success(`${urls.length} document(s) ajoute(s)`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer les documents");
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
            documentUrls={draft.documentUrls}
            onChange={mergeDraft}
            onUploadPhotos={uploadPhotos}
            onRemovePhoto={removePhoto}
            onUploadDocuments={uploadDocuments}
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
        return <StepContact />;
    }
  };

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p>Vous devez etre connecte pour deposer une annonce.</p>
      </main>
    );
  }

  if (isLoadingDraft) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p>Chargement de votre brouillon...</p>
      </main>
    );
  }

  if (draftLoadError) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md text-center">
          <p className="text-sm text-destructive">{draftLoadError}</p>
          <Button className="mt-4" onClick={() => setDraftLoadNonce((value) => value + 1)}>
            Reessayer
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
            Retour a l'accueil
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:inline-flex">
              <Plus className="h-4 w-4" />
              Deposer une annonce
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
