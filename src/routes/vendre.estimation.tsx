import { useEffect, useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ChevronLeft, Home, ImagePlus, LoaderCircle, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitEstimationRequest, type EstimationRequestDetails } from "@/lib/api";

export const Route = createFileRoute("/vendre/estimation")({
  head: () => ({
    meta: [
      { title: "Estimer mon bien - AgenceRose" },
      { name: "description", content: "Décrivez votre bien et recevez une estimation personnalisée par notre équipe." },
    ],
  }),
  component: EstimationPage,
});

const amenities = ["Garage", "Parking", "Jardin", "Piscine", "Terrasse", "Balcon", "Cave", "Ascenseur", "Meublé", "Climatisation"];

const initialDetails: EstimationRequestDetails = {
  propertyType: "APARTMENT",
  transactionType: "SALE",
  address: "",
  city: "Kinshasa",
  commune: "",
  neighborhood: "",
  surfaceArea: 0,
  landArea: 0,
  bedrooms: 0,
  bathrooms: 0,
  rooms: 0,
  yearBuilt: 0,
  condition: "GOOD",
  occupancy: "OWNER_OCCUPIED",
  amenities: [],
  description: "",
  desiredPrice: 0,
  currency: "USD",
};

function EstimationPage() {
  const [submitted, setSubmitted] = useState(false);
  const [contact, setContact] = useState({ fullName: "", email: "", phone: "" });
  const [details, setDetails] = useState<EstimationRequestDetails>(initialDetails);
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);
  const submit = useMutation({
    mutationFn: () => submitEstimationRequest({ ...contact, details, images }),
    onSuccess: () => setSubmitted(true),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Impossible d'envoyer votre demande"),
  });
  const set = <K extends keyof EstimationRequestDetails>(key: K, value: EstimationRequestDetails[K]) =>
    setDetails((current) => ({ ...current, [key]: value }));
  const setNumber = (key: keyof EstimationRequestDetails, value: string) => set(key, value === "" ? 0 : Number(value));
  const toggleAmenity = (item: string) =>
    set("amenities", details.amenities.includes(item) ? details.amenities.filter((entry) => entry !== item) : [...details.amenities, item]);
  const addImages = (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files);
    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      toast.error("Utilisez des images JPEG, PNG ou WebP de 10 Mo maximum.");
      return;
    }
    if (images.length + selected.length > 5) {
      toast.error("Vous pouvez joindre 5 images maximum.");
      return;
    }
    setImages((current) => [...current, ...selected]);
  };

  return (
    <div className="min-h-dvh bg-background">
      <Header solid />
      <main className="section-shell pb-20 pt-32 sm:pt-40">
        <div className="mx-auto max-w-4xl">
          <a href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary"><ChevronLeft className="size-4" /> Retour à l'accueil</a>
          {submitted ? <SuccessState /> : (
            <>
              <div className="mt-6 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Vendre avec AgenceRose</p>
                <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Faisons estimer votre bien</h1>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">Donnez-nous les informations les plus précises possible. Notre équipe étudiera votre dossier et vous contactera avec une estimation argumentée.</p>
              </div>
              <form className="mt-10 grid gap-6" onSubmit={(event) => { event.preventDefault(); submit.mutate(); }}>
                <Section icon={Home} title="Vos coordonnées" description="Nous utiliserons ces informations uniquement pour le suivi de votre estimation.">
                  <div className="grid gap-4 sm:grid-cols-2"><Field label="Nom complet *"><Input required value={contact.fullName} onChange={(e) => setContact({ ...contact, fullName: e.target.value })} placeholder="Jean Kabasele" /></Field><Field label="Téléphone *"><Input required type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="+243 8 00 00 00 00" /></Field></div>
                  <Field label="Adresse e-mail *"><Input required type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} placeholder="vous@exemple.com" /></Field>
                </Section>
                <Section icon={MapPin} title="Localisation du bien" description="Une localisation détaillée améliore fortement la précision de l'estimation.">
                  <div className="grid gap-4 sm:grid-cols-2"><Field label="Adresse / avenue *"><Input required value={details.address} onChange={(e) => set("address", e.target.value)} placeholder="Av. des Batetela, n° 24" /></Field><Field label="Ville *"><Input required value={details.city} onChange={(e) => set("city", e.target.value)} /></Field><Field label="Commune"><Input value={details.commune} onChange={(e) => set("commune", e.target.value)} placeholder="Gombe" /></Field><Field label="Quartier"><Input value={details.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} placeholder="Golf" /></Field></div>
                </Section>
                <Section icon={Home} title="Caractéristiques du bien" description="Ces éléments servent de base à notre analyse comparative.">
                  <div className="grid gap-4 sm:grid-cols-3"><Field label="Type *"><select required value={details.propertyType} onChange={(e) => set("propertyType", e.target.value)}><option value="APARTMENT">Appartement</option><option value="HOUSE">Maison</option><option value="VILLA">Villa</option><option value="LAND">Terrain</option><option value="COMMERCIAL">Local commercial</option><option value="OFFICE">Bureau</option></select></Field><Field label="Projet *"><select required value={details.transactionType} onChange={(e) => set("transactionType", e.target.value)}><option value="SALE">Vente</option><option value="RENTAL_LONG">Location longue durée</option><option value="RENTAL_SHORT">Location courte durée</option></select></Field><Field label="État général *"><select required value={details.condition} onChange={(e) => set("condition", e.target.value)}><option value="NEW">Neuf</option><option value="EXCELLENT">Excellent</option><option value="GOOD">Bon état</option><option value="TO_RENOVATE">À rénover</option></select></Field></div>
                  <div className="grid gap-4 sm:grid-cols-4"><Field label="Surface habitable (m²) *"><Input required min="1" type="number" value={details.surfaceArea || ""} onChange={(e) => setNumber("surfaceArea", e.target.value)} /></Field><Field label="Terrain (m²)"><Input min="0" type="number" value={details.landArea || ""} onChange={(e) => setNumber("landArea", e.target.value)} /></Field><Field label="Chambres"><Input min="0" type="number" value={details.bedrooms || ""} onChange={(e) => setNumber("bedrooms", e.target.value)} /></Field><Field label="Salles de bain"><Input min="0" type="number" value={details.bathrooms || ""} onChange={(e) => setNumber("bathrooms", e.target.value)} /></Field></div>
                  <div className="grid gap-4 sm:grid-cols-3"><Field label="Pièces"><Input min="0" type="number" value={details.rooms || ""} onChange={(e) => setNumber("rooms", e.target.value)} /></Field><Field label="Année de construction"><Input min="1800" max={new Date().getFullYear()} type="number" value={details.yearBuilt || ""} onChange={(e) => setNumber("yearBuilt", e.target.value)} /></Field><Field label="Occupation"><select value={details.occupancy} onChange={(e) => set("occupancy", e.target.value)}><option value="OWNER_OCCUPIED">Occupé par le propriétaire</option><option value="TENANT_OCCUPIED">Loué</option><option value="VACANT">Libre</option><option value="UNDER_CONSTRUCTION">En construction</option></select></Field></div>
                  <div><p className="mb-2 text-sm font-semibold">Équipements et atouts</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{amenities.map((item) => <label key={item} className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm"><input type="checkbox" checked={details.amenities.includes(item)} onChange={() => toggleAmenity(item)} />{item}</label>)}</div></div>
                </Section>
                <Section icon={Home} title="Votre objectif" description="Un prix souhaité nous aide à comprendre votre projet, sans remplacer notre analyse.">
                  <div className="grid gap-4 sm:grid-cols-[1fr_180px]"><Field label="Prix souhaité (optionnel)"><Input min="0" type="number" value={details.desiredPrice || ""} onChange={(e) => setNumber("desiredPrice", e.target.value)} /></Field><Field label="Devise"><select value={details.currency} onChange={(e) => set("currency", e.target.value as "USD" | "CDF")}><option value="USD">USD</option><option value="CDF">CDF</option></select></Field></div>
                  <Field label="Description complémentaire"><Textarea value={details.description} onChange={(e) => set("description", e.target.value)} placeholder="Travaux récents, vue, particularités, documents disponibles..." rows={5} /></Field>
                </Section>
                <Section icon={ImagePlus} title="Photos du bien" description="Ajoutez jusqu'à 5 photos (JPEG, PNG ou WebP, 10 Mo maximum par image).">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-6 text-sm font-semibold text-muted-foreground hover:bg-secondary/50">
                    <ImagePlus className="size-5" /> Ajouter des photos
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(event) => { addImages(event.target.files); event.currentTarget.value = ""; }} disabled={images.length >= 5} />
                  </label>
                  {images.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{images.map((file, index) => <div key={`${file.name}-${file.lastModified}`} className="relative overflow-hidden rounded-lg border border-border"><img src={previewUrls[index]} alt={file.name} className="aspect-square w-full object-cover" /><button type="button" aria-label="Retirer la photo" className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-black/70 text-white" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X className="size-4" /></button></div>)}</div> : null}
                  <p className="text-xs text-muted-foreground">{images.length}/5 photos sélectionnées</p>
                </Section>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5"><p className="max-w-xl text-xs leading-relaxed text-muted-foreground">En soumettant ce formulaire, vous acceptez qu'AgenceRose vous contacte au sujet de cette demande d'estimation.</p><Button type="submit" size="lg" disabled={submit.isPending}>{submit.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} Soumettre ma demande</Button></div>
              </form>
            </>
          )}
        </div>
      </main>
      <Footer /><LazyAuthModal />
    </div>
  );
}

function SuccessState() { return <div className="mt-16 rounded-2xl border border-success/30 bg-success/5 p-10 text-center"><CheckCircle2 className="mx-auto size-12 text-success" /><h1 className="mt-5 text-3xl font-extrabold">Demande bien reçue</h1><p className="mx-auto mt-3 max-w-lg text-muted-foreground">Notre équipe va étudier votre bien et vous recontactera rapidement avec les prochaines étapes.</p><Button asChild className="mt-7"><a href="/">Retour à l'accueil</a></Button></div>; }
function Section({ icon: Icon, title, description, children }: { icon: typeof Home; title: string; description: string; children: ReactNode }) { return <section className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-7"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span><div><h2 className="text-lg font-bold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div></div><div className="mt-6 grid gap-4">{children}</div></section>; }
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="grid gap-1.5 text-sm font-semibold">{label}{children}</label>; }
