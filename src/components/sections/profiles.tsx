import { type FormEvent, useState } from "react";
import { ArrowRight, Building2, Handshake, LoaderCircle, UserRound } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { SectionHeading, Reveal } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useApp } from "@/context/app-context";
import {
  submitCommissionnaireRequest,
  submitPromoterRequest,
  type CommissionnaireRequestPayload,
  type PromoterRequestPayload,
} from "@/lib/api";

const PROFILES = [
  { label: "CLIENT", icon: UserRound, action: "Commencer ma recherche", kind: "search" },
  { label: "PROMOTEUR", icon: Building2, action: "Présenter un programme", kind: "promoter" },
  { label: "COMMISSIONNAIRE", icon: Handshake, action: "Devenir partenaire", kind: "partner" },
] as const;

const EMPTY_FORM: PromoterRequestPayload = {
  companyName: "",
  legalRepresentative: "",
  registrationNumber: "",
  taxNumber: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  website: "",
  activityDescription: "",
};

const EMPTY_COMMISSIONNAIRE_FORM: CommissionnaireRequestPayload = {
  organizationName: "",
  phone: "",
  email: "",
  city: "",
  zones: "",
  experience: "",
  website: "",
  motivation: "",
  termsAccepted: false,
};

export function Profiles() {
  const { requireAuth, user } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<PromoterRequestPayload>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commissionnaireOpen, setCommissionnaireOpen] = useState(false);
  const [commissionnaireForm, setCommissionnaireForm] = useState<CommissionnaireRequestPayload>(
    EMPTY_COMMISSIONNAIRE_FORM,
  );
  const [isCommissionnaireSubmitting, setIsCommissionnaireSubmitting] = useState(false);

  const openPromoterForm = () => {
    requireAuth(() => {
      setForm({ ...EMPTY_FORM, legalRepresentative: user?.name ?? "", email: user?.email ?? "" });
      setFormOpen(true);
    });
  };

  const updateField = (field: keyof PromoterRequestPayload, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateCommissionnaireField = (
    field: keyof CommissionnaireRequestPayload,
    value: string | boolean,
  ) => {
    setCommissionnaireForm((current) => ({ ...current, [field]: value }));
  };

  const openCommissionnaireForm = () => {
    requireAuth(() => {
      setCommissionnaireForm({
        ...EMPTY_COMMISSIONNAIRE_FORM,
        phone: "",
        email: user?.email ?? "",
      });
      setCommissionnaireOpen(true);
    });
  };

  const submitCommissionnaire = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const required: Array<keyof CommissionnaireRequestPayload> = [
      "phone",
      "email",
      "city",
      "zones",
      "experience",
      "motivation",
    ];
    if (required.some((field) => !String(commissionnaireForm[field] ?? "").trim())) {
      toast.error("Veuillez renseigner tous les champs obligatoires.");
      return;
    }
    if (!commissionnaireForm.termsAccepted) {
      toast.error("Veuillez accepter les conditions du partenariat.");
      return;
    }
    setIsCommissionnaireSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(commissionnaireForm).map(([key, value]) => [
          key,
          typeof value === "string" ? value.trim() || undefined : value,
        ]),
      ) as CommissionnaireRequestPayload;
      await submitCommissionnaireRequest(payload);
      toast.success("Votre demande de partenariat a bien été envoyée.");
      setCommissionnaireForm(EMPTY_COMMISSIONNAIRE_FORM);
      setCommissionnaireOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer la demande.");
    } finally {
      setIsCommissionnaireSubmitting(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const required: Array<keyof PromoterRequestPayload> = [
      "companyName",
      "legalRepresentative",
      "registrationNumber",
      "phone",
      "email",
      "address",
      "city",
      "activityDescription",
    ];
    if (required.some((field) => !String(form[field] ?? "").trim())) {
      toast.error("Veuillez renseigner tous les champs obligatoires.");
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim() || undefined]),
      ) as PromoterRequestPayload;
      await submitPromoterRequest(payload);
      toast.success("Votre demande de badge Promoteur a bien été envoyée.");
      setForm(EMPTY_FORM);
      setFormOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d'envoyer la demande.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (
    label: string,
    key: keyof PromoterRequestPayload,
    type = "text",
    required = true,
  ) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`promoter-${key}`}>
        {label} {required ? "*" : "(facultatif)"}
      </Label>
      <Input
        id={`promoter-${key}`}
        type={type}
        value={form[key] ?? ""}
        onChange={(event) => updateField(key, event.target.value)}
        required={required}
      />
    </div>
  );

  return (
    <>
      <section id="profils" className="bg-background py-20">
        <div className="section-shell">
          <SectionHeading
            eyebrow="AgenceRose"
            title="Choisissez votre profil"
            description="Un parcours simple, adapté à votre projet immobilier."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {PROFILES.map((profile, index) => (
              <Reveal key={profile.label} delay={index * 0.08} className="h-full">
                <article className="group hover-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-[var(--shadow-soft)]">
                  <span className="grid size-14 place-items-center rounded-2xl bg-ink text-ink-foreground transition-colors duration-300 group-hover:bg-primary">
                    <profile.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-xl font-extrabold">{profile.label}</h3>
                  <Button
                    asChild={profile.kind === "search"}
                    variant="link"
                    className="mt-auto h-auto w-fit p-0 pt-8"
                    onClick={
                      profile.kind === "promoter"
                        ? openPromoterForm
                        : profile.kind === "partner"
                          ? openCommissionnaireForm
                          : undefined
                    }
                  >
                    {profile.kind === "search" ? (
                      <Link to="/proprietes">
                        {profile.action} <ArrowRight />
                      </Link>
                    ) : profile.kind === "partner" ? (
                      <>
                        {profile.action} <ArrowRight />
                      </>
                    ) : (
                      <>
                        {profile.action} <ArrowRight />
                      </>
                    )}
                  </Button>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Demander le badge Promoteur</DialogTitle>
            <DialogDescription>
              Partagez les informations de votre société. Notre équipe vérifiera votre dossier avant
              validation.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-6" onSubmit={submit}>
            <section className="grid gap-4">
              <h3 className="border-b pb-2 text-sm font-semibold">Entreprise</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("Nom de l’entreprise", "companyName")}
                {field("Représentant légal", "legalRepresentative")}
                {field("RCCM / numéro d’immatriculation", "registrationNumber")}
                {field("NIF / identifiant fiscal", "taxNumber", "text", false)}
                {field("Téléphone professionnel", "phone", "tel")}
                {field("E-mail professionnel", "email", "email")}
                {field("Adresse du siège", "address")}
                {field("Ville", "city")}
                {field("Site web", "website", "url", false)}
              </div>
            </section>
            <section className="grid gap-2">
              <Label htmlFor="promoter-activityDescription">
                Présentez votre activité et vos programmes *
              </Label>
              <Textarea
                id="promoter-activityDescription"
                value={form.activityDescription}
                onChange={(event) => updateField("activityDescription", event.target.value)}
                placeholder="Types de programmes, zones d’intervention, références..."
                minLength={20}
                required
                className="min-h-28"
              />
            </section>
            <p className="text-xs text-muted-foreground">
              Les justificatifs (RCCM, identification fiscale et pièce du représentant) pourront
              être demandés par notre équipe lors de la vérification.
            </p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <LoaderCircle className="size-4 animate-spin" />} Envoyer ma
                demande
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={commissionnaireOpen} onOpenChange={setCommissionnaireOpen}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Devenir commissionnaire partenaire</DialogTitle>
            <DialogDescription>
              Présentez votre profil et votre réseau. Notre équipe vous contactera après étude de
              votre demande.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-6" onSubmit={submitCommissionnaire}>
            <section className="grid gap-4">
              <h3 className="border-b pb-2 text-sm font-semibold">Coordonnées</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label htmlFor="commissionnaire-organizationName">
                    Structure ou agence (facultatif)
                  </Label>
                  <Input
                    id="commissionnaire-organizationName"
                    value={commissionnaireForm.organizationName ?? ""}
                    onChange={(event) =>
                      updateCommissionnaireField("organizationName", event.target.value)
                    }
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-phone">Téléphone *</Label>
                  <Input
                    id="commissionnaire-phone"
                    type="tel"
                    value={commissionnaireForm.phone}
                    onChange={(event) => updateCommissionnaireField("phone", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-email">E-mail *</Label>
                  <Input
                    id="commissionnaire-email"
                    type="email"
                    value={commissionnaireForm.email}
                    onChange={(event) => updateCommissionnaireField("email", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-city">Ville *</Label>
                  <Input
                    id="commissionnaire-city"
                    value={commissionnaireForm.city}
                    onChange={(event) => updateCommissionnaireField("city", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-zones">Zones couvertes *</Label>
                  <Input
                    id="commissionnaire-zones"
                    placeholder="Communes, quartiers ou villes"
                    value={commissionnaireForm.zones}
                    onChange={(event) => updateCommissionnaireField("zones", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label htmlFor="commissionnaire-website">
                    Site web ou portfolio (facultatif)
                  </Label>
                  <Input
                    id="commissionnaire-website"
                    type="url"
                    placeholder="https://"
                    value={commissionnaireForm.website ?? ""}
                    onChange={(event) => updateCommissionnaireField("website", event.target.value)}
                  />
                </div>
              </div>
            </section>
            <section className="grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="commissionnaire-experience">Votre expérience immobilière *</Label>
                <Textarea
                  id="commissionnaire-experience"
                  value={commissionnaireForm.experience}
                  onChange={(event) => updateCommissionnaireField("experience", event.target.value)}
                  placeholder="Depuis combien de temps exercez-vous et sur quels types de biens ?"
                  minLength={10}
                  required
                  className="min-h-24"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="commissionnaire-motivation">
                  Pourquoi rejoindre AgenceRose ? *
                </Label>
                <Textarea
                  id="commissionnaire-motivation"
                  value={commissionnaireForm.motivation}
                  onChange={(event) => updateCommissionnaireField("motivation", event.target.value)}
                  placeholder="Décrivez votre réseau, vos objectifs et votre motivation..."
                  minLength={20}
                  required
                  className="min-h-28"
                />
              </div>
            </section>
            <label className="flex items-start gap-2 text-sm text-muted-foreground">
              <Checkbox
                checked={commissionnaireForm.termsAccepted}
                onCheckedChange={(checked) =>
                  updateCommissionnaireField("termsAccepted", checked === true)
                }
              />
              <span>
                J’accepte les conditions du programme partenaire et l’utilisation de mes
                informations pour l’étude de ma demande. *
              </span>
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCommissionnaireOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isCommissionnaireSubmitting}>
                {isCommissionnaireSubmitting && <LoaderCircle className="size-4 animate-spin" />}
                Envoyer ma demande
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
