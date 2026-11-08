import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Building2, CheckCircle2, FileText, Home, ImageIcon, LoaderCircle, MapPin, Save, Send } from "lucide-react";
import { toast } from "sonner";
import { StepAdresse } from "@/components/listing/steps/StepAdresse";
import { StepCaracteristiques } from "@/components/listing/steps/StepCaracteristiques";
import { StepDescription } from "@/components/listing/steps/StepDescription";
import { StepEnergie } from "@/components/listing/steps/StepEnergie";
import { StepPhotos } from "@/components/listing/steps/StepPhotos";
import { StepPrix } from "@/components/listing/steps/StepPrix";
import { getListingPricePayload } from "@/data/listing";
import { StepType } from "@/components/listing/steps/StepType";
import { Button } from "@/components/ui/button";
import { DEFAULT_LISTING_DRAFT, getListingValidationIssues, getPropertyCharacteristics, sanitizePropertyCharacteristics, type ListingDraft, type ListingDocument } from "@/data/listing";
import { createCrmPublishedProperty, uploadPropertyDocument, uploadPropertyPhotos, type PropertyDraftPayload } from "@/lib/api";

export const Route = createFileRoute("/_crm/crm/publier-bien")({ head: () => ({ meta: [{ title: "Publier un bien - Agence Rose CRM" }] }), component: PublishCrmProperty });

const PROPERTY_TYPE_MAP: Record<string, NonNullable<PropertyDraftPayload["type"]>> = { appartement: "APARTMENT", maison: "HOUSE", villa: "VILLA", studio: "APARTMENT", terrain: "LAND", local: "COMMERCIAL", bureau: "OFFICE", immeuble: "OTHER", parking: "LOT" };
const sections = [{ id: "bien", label: "Bien", icon: Home }, { id: "localisation", label: "Localisation", icon: MapPin }, { id: "details", label: "Détails", icon: FileText }, { id: "medias", label: "Médias", icon: ImageIcon }] as const;

function buildPayload(draft: ListingDraft): PropertyDraftPayload & { reference: string } {
  const characteristics = sanitizePropertyCharacteristics(draft);
  const environmentAmenities = Object.entries(draft.features).filter(([, enabled]) => enabled).map(([name]) => name);
  return {
    reference: `CRM-${Date.now()}`, title: draft.title.trim(), description: [draft.description.trim(), draft.highlights.trim()].filter(Boolean).join("\n\n"),
    type: PROPERTY_TYPE_MAP[draft.propertyType] ?? "OTHER", transactionType: draft.transaction === "location" ? "RENTAL_LONG" : "SALE", ...getListingPricePayload(draft),
    ...(draft.transaction === "location" ? { pricePeriod: "monthly" } : {}), negotiable: Boolean(draft.negotiable), virtualTour: Boolean(draft.virtualTour), availableImmediately: Boolean(draft.availableImmediately), hidePrice: Boolean(draft.hidePrice),
    energyClass: getPropertyCharacteristics(draft.propertyType).hasEnergyReport ? draft.energy : null, gesClass: getPropertyCharacteristics(draft.propertyType).hasEnergyReport ? draft.ges : null, currency: "USD",
    surfaceArea: characteristics.surfaceArea, bedrooms: characteristics.bedrooms, bathrooms: characteristics.bathrooms, yearBuilt: characteristics.yearBuilt,
    amenities: [...new Set([...characteristics.amenities, ...environmentAmenities])], province: draft.province || undefined, city: draft.city || undefined, commune: draft.commune || undefined, neighborhood: draft.neighborhood || undefined, avenue: draft.avenue || undefined, landmark: draft.landmark || undefined, latitude: draft.latitude, longitude: draft.longitude, exactLocationConsent: false,
  };
}

function FormSection({ id, number, title, description, children }: { id: string; number: string; title: string; description: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 border-b border-border px-5 py-7 last:border-b-0 sm:px-8 sm:py-9"><div className="mb-7 flex gap-4"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">{number}</span><div><h2 className="font-display text-lg font-bold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div></div>{children}</section>;
}

function PublishCrmProperty() {
  const [draft, setDraft] = useState<ListingDraft>(DEFAULT_LISTING_DRAFT);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [publishedReference, setPublishedReference] = useState<string | null>(null);
  const pendingPhotos = useRef(new Map<string, File>());
  const pendingDocuments = useRef(new Map<string, File>());
  const mergeDraft = (next: Partial<ListingDraft>) => setDraft((previous) => { const merged = { ...previous, ...next }; return next.propertyType ? { ...merged, ...sanitizePropertyCharacteristics(merged) } : merged; });

  const uploadPhotos = async (files: File[]) => {
    const urls = files.filter((file) => file.size <= 10 * 1024 * 1024).slice(0, 10).map((file) => { const url = URL.createObjectURL(file); pendingPhotos.current.set(url, file); return url; });
    setDraft((previous) => ({ ...previous, photoUrls: [...new Set([...previous.photoUrls, ...urls])] }));
  };
  const removePhoto = async (url: string) => { pendingPhotos.current.delete(url); URL.revokeObjectURL(url); setDraft((previous) => ({ ...previous, photoUrls: previous.photoUrls.filter((item) => item !== url) })); };
  const uploadDocuments = async (files: File[]) => { const documents = files.filter((file) => file.size <= 20 * 1024 * 1024).map((file) => { const url = URL.createObjectURL(file); pendingDocuments.current.set(url, file); return { name: file.name, url }; }); setDraft((previous) => ({ ...previous, documents: [...previous.documents, ...documents] })); };
  const removeDocument = async (document: ListingDocument) => { pendingDocuments.current.delete(document.url); URL.revokeObjectURL(document.url); setDraft((previous) => ({ ...previous, documents: previous.documents.filter((item) => item.url !== document.url) })); };
  const saveDraft = () => { setIsSaving(true); window.setTimeout(() => { setIsSaving(false); toast.success("Votre saisie est conservée sur cette page. Publiez-la quand elle est complète."); }, 250); };

  const publish = async () => {
    const issue = getListingValidationIssues(draft)[0];
    if (issue) { toast.error(issue.message); const target = issue.stepId === "adresse" ? "localisation" : issue.stepId === "photos" ? "medias" : "details"; document.getElementById(target)?.scrollIntoView({ behavior: "smooth" }); return; }
    setIsPublishing(true);
    try {
      const property = await createCrmPublishedProperty(buildPayload(draft));
      const files = Array.from(pendingPhotos.current.values());
      if (files.length) await uploadPropertyPhotos(property.id, files);
      await Promise.all(Array.from(pendingDocuments.current.values()).map((file) => uploadPropertyDocument(property.id, file)));
      setPublishedReference(property.reference); toast.success("Bien vérifié et publié directement sur le site.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Impossible de publier le bien"); } finally { setIsPublishing(false); }
  };

  if (publishedReference) return <div className="mx-auto w-full max-w-3xl px-5 py-16"><div className="rounded-xl border bg-card p-8 text-center shadow-sm"><CheckCircle2 className="mx-auto size-12 text-success" /><h1 className="mt-4 font-display text-2xl font-extrabold">Annonce publiée</h1><p className="mt-2 text-sm text-muted-foreground">Référence {publishedReference}. Le bien est vérifié et visible immédiatement.</p><div className="mt-6 flex justify-center gap-2"><Button onClick={() => { setPublishedReference(null); setDraft(DEFAULT_LISTING_DRAFT); pendingPhotos.current.clear(); pendingDocuments.current.clear(); }}>Publier un autre bien</Button><Button variant="outline" asChild><Link to="/crm/biens">Voir les biens</Link></Button></div></div></div>;

  const busy = isSaving || isPublishing;
  return <div className="mx-auto w-full max-w-7xl pb-24"><div className="mb-6 flex flex-wrap items-start gap-4"><div className="min-w-0"><Button asChild variant="ghost" size="sm" className="mb-2 -ml-3 text-muted-foreground"><Link to="/crm/biens"><ArrowLeft className="size-4" /> Retour aux biens</Link></Button><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Publier un bien</h1><p className="mt-1 text-sm text-muted-foreground">Renseignez la fiche complète du bien sur une seule page.</p></div><div className="ml-auto hidden items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm sm:flex"><Building2 className="size-4 text-primary" /><span className="font-medium">Publication directe CRM</span></div></div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_240px]"><form className="overflow-hidden rounded-xl border bg-card shadow-sm" onSubmit={(event) => { event.preventDefault(); void publish(); }}><FormSection id="bien" number="1" title="Le bien" description="Choisissez le type de transaction et la catégorie du bien."><StepType transaction={draft.transaction} propertyType={draft.propertyType} onChange={mergeDraft} /></FormSection><FormSection id="localisation" number="2" title="Localisation" description="Précisez l'adresse utilisée pour présenter et géolocaliser le bien."><StepAdresse {...draft} onChange={mergeDraft} /></FormSection><FormSection id="details" number="3" title="Détails de l'annonce" description="Ajoutez les caractéristiques, le descriptif et les conditions commerciales."><StepCaracteristiques {...draft} onChange={mergeDraft} />{getPropertyCharacteristics(draft.propertyType).hasEnergyReport && <StepEnergie energy={draft.energy} ges={draft.ges} onChange={mergeDraft} />}<StepDescription title={draft.title} description={draft.description} highlights={draft.highlights} features={draft.features} onChange={mergeDraft} /><StepPrix {...draft} onChange={mergeDraft} /></FormSection><FormSection id="medias" number="4" title="Photos et documents" description="Présentez le bien avec des médias récents et les pièces utiles."><StepPhotos photoUrls={draft.photoUrls} documents={draft.documents} onUploadPhotos={uploadPhotos} onRemovePhoto={removePhoto} onUploadDocuments={uploadDocuments} onRemoveDocument={removeDocument} /></FormSection></form>
      <aside className="space-y-4 lg:sticky lg:top-20"><nav className="rounded-xl border bg-card p-2 shadow-sm" aria-label="Sections du formulaire">{sections.map((section) => <a key={section.id} href={`#${section.id}`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><section.icon className="size-4" /><span>{section.label}</span></a>)}</nav><div className="rounded-xl border bg-card p-4 shadow-sm"><div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" /><div><p className="text-sm font-semibold">Publication CRM</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Le bien sera vérifié et publié directement sur le site, indépendamment du cycle agence.</p></div></div></div><div className="hidden gap-2 lg:grid"><Button type="button" variant="outline" disabled={busy} onClick={saveDraft}>{isSaving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Enregistrer</Button><Button type="button" disabled={busy} onClick={() => void publish()}>{isPublishing ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />} Publier l'annonce</Button></div></aside></div>
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden"><div className="mx-auto flex max-w-7xl gap-2"><Button type="button" variant="outline" className="flex-1" disabled={busy} onClick={saveDraft}>{isSaving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />} Brouillon</Button><Button type="button" className="flex-1" disabled={busy} onClick={() => void publish()}>{isPublishing ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />} Publier</Button></div></div>
  </div>;
}
