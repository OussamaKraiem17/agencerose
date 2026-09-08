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
import { useI18n } from "@/i18n";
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
  const { language, t } = useI18n();
  const text = (fr: string, en: string) => (language === "fr" ? fr : en);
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
      toast.error(t("home.requiredFields"));
      return;
    }
    if (!commissionnaireForm.termsAccepted) {
      toast.error(t("home.acceptPartnerTerms"));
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
      toast.success(t("home.partnerRequestSent"));
      setCommissionnaireForm(EMPTY_COMMISSIONNAIRE_FORM);
      setCommissionnaireOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("home.requestFailed"));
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
      toast.error(t("home.requiredFields"));
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, value.trim() || undefined]),
      ) as PromoterRequestPayload;
      await submitPromoterRequest(payload);
      toast.success(t("home.promoterRequestSent"));
      setForm(EMPTY_FORM);
      setFormOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("home.requestFailed"));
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
        {label} {required ? "*" : text("(facultatif)", "(optional)")}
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
            title={t("home.chooseProfile")}
            description={t("home.profileBody")}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {PROFILES.map((profile, index) => (
              <Reveal key={profile.label} delay={index * 0.08} className="h-full">
                <article className="group hover-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-[var(--shadow-soft)]">
                  <span className="grid size-14 place-items-center rounded-2xl bg-ink text-ink-foreground transition-colors duration-300 group-hover:bg-primary">
                    <profile.icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 text-xl font-extrabold">
                    {t(
                      profile.label === "CLIENT"
                        ? "home.client"
                        : profile.label === "PROMOTEUR"
                          ? "home.promoter"
                          : "home.commissionnaire",
                    )}
                  </h3>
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
                        {t(
                          profile.action === "Commencer ma recherche"
                            ? "home.startSearch"
                            : profile.action === "Présenter un programme"
                              ? "home.presentProgram"
                              : "home.becomePartner",
                        )}{" "}
                        <ArrowRight />
                      </Link>
                    ) : profile.kind === "partner" ? (
                      <>
                        {t(
                          profile.action === "Commencer ma recherche"
                            ? "home.startSearch"
                            : profile.action === "Présenter un programme"
                              ? "home.presentProgram"
                              : "home.becomePartner",
                        )}{" "}
                        <ArrowRight />
                      </>
                    ) : (
                      <>
                        {t(
                          profile.action === "Commencer ma recherche"
                            ? "home.startSearch"
                            : profile.action === "Présenter un programme"
                              ? "home.presentProgram"
                              : "home.becomePartner",
                        )}{" "}
                        <ArrowRight />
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
            <DialogTitle>{t("home.promoterBadge")}</DialogTitle>
            <DialogDescription>{t("home.promoterDescription")}</DialogDescription>
          </DialogHeader>
          <form className="grid gap-6" onSubmit={submit}>
            <section className="grid gap-4">
              <h3 className="border-b pb-2 text-sm font-semibold">
                {text("Entreprise", "Company")}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {field(text("Nom de l’entreprise", "Company name"), "companyName")}
                {field(text("Représentant légal", "Legal representative"), "legalRepresentative")}
                {field(
                  text("RCCM / numéro d’immatriculation", "Registration number"),
                  "registrationNumber",
                )}
                {field(
                  text("NIF / identifiant fiscal", "Tax identification number"),
                  "taxNumber",
                  "text",
                  false,
                )}
                {field(text("Téléphone professionnel", "Business phone"), "phone", "tel")}
                {field(text("E-mail professionnel", "Business email"), "email", "email")}
                {field(text("Adresse du siège", "Registered office address"), "address")}
                {field(text("Ville", "City"), "city")}
                {field(text("Site web", "Website"), "website", "url", false)}
              </div>
            </section>
            <section className="grid gap-2">
              <Label htmlFor="promoter-activityDescription">
                {text(
                  "Présentez votre activité et vos programmes *",
                  "Describe your business and developments *",
                )}
              </Label>
              <Textarea
                id="promoter-activityDescription"
                value={form.activityDescription}
                onChange={(event) => updateField("activityDescription", event.target.value)}
                placeholder={text(
                  "Types de programmes, zones d’intervention, références...",
                  "Development types, areas of operation, references...",
                )}
                minLength={20}
                required
                className="min-h-28"
              />
            </section>
            <p className="text-xs text-muted-foreground">
              {text(
                "Les justificatifs (RCCM, identification fiscale et pièce du représentant) pourront être demandés par notre équipe lors de la vérification.",
                "Supporting documents (registration, tax identification and representative ID) may be requested by our team during verification.",
              )}
            </p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                {text("Annuler", "Cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}{" "}
                {text("Envoyer ma demande", "Send my request")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={commissionnaireOpen} onOpenChange={setCommissionnaireOpen}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {text("Devenir commissionnaire partenaire", "Become a partner broker")}
            </DialogTitle>
            <DialogDescription>{t("home.partnerDescription")}</DialogDescription>
          </DialogHeader>
          <form className="grid gap-6" onSubmit={submitCommissionnaire}>
            <section className="grid gap-4">
              <h3 className="border-b pb-2 text-sm font-semibold">
                {text("Coordonnées", "Contact details")}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label htmlFor="commissionnaire-organizationName">
                    {text("Structure ou agence (facultatif)", "Organization or agency (optional)")}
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
                  <Label htmlFor="commissionnaire-phone">{text("Téléphone *", "Phone *")}</Label>
                  <Input
                    id="commissionnaire-phone"
                    type="tel"
                    value={commissionnaireForm.phone}
                    onChange={(event) => updateCommissionnaireField("phone", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-email">{text("E-mail *", "Email *")}</Label>
                  <Input
                    id="commissionnaire-email"
                    type="email"
                    value={commissionnaireForm.email}
                    onChange={(event) => updateCommissionnaireField("email", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-city">{text("Ville *", "City *")}</Label>
                  <Input
                    id="commissionnaire-city"
                    value={commissionnaireForm.city}
                    onChange={(event) => updateCommissionnaireField("city", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="commissionnaire-zones">
                    {text("Zones couvertes *", "Areas covered *")}
                  </Label>
                  <Input
                    id="commissionnaire-zones"
                    placeholder={text(
                      "Communes, quartiers ou villes",
                      "Municipalities, neighborhoods or cities",
                    )}
                    value={commissionnaireForm.zones}
                    onChange={(event) => updateCommissionnaireField("zones", event.target.value)}
                    required
                  />
                </div>
                <div className="grid gap-1.5 sm:col-span-2">
                  <Label htmlFor="commissionnaire-website">
                    {text("Site web ou portfolio (facultatif)", "Website or portfolio (optional)")}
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
                <Label htmlFor="commissionnaire-experience">
                  {text("Votre expérience immobilière *", "Your real estate experience *")}
                </Label>
                <Textarea
                  id="commissionnaire-experience"
                  value={commissionnaireForm.experience}
                  onChange={(event) => updateCommissionnaireField("experience", event.target.value)}
                  placeholder={text(
                    "Depuis combien de temps exercez-vous et sur quels types de biens ?",
                    "How long have you worked in real estate and with which property types?",
                  )}
                  minLength={10}
                  required
                  className="min-h-24"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="commissionnaire-motivation">
                  {text("Pourquoi rejoindre AgenceRose ? *", "Why join AgenceRose? *")}
                </Label>
                <Textarea
                  id="commissionnaire-motivation"
                  value={commissionnaireForm.motivation}
                  onChange={(event) => updateCommissionnaireField("motivation", event.target.value)}
                  placeholder={text(
                    "Décrivez votre réseau, vos objectifs et votre motivation...",
                    "Describe your network, goals and motivation...",
                  )}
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
                {text(
                  "J’accepte les conditions du programme partenaire et l’utilisation de mes informations pour l’étude de ma demande. *",
                  "I accept the partner program terms and the use of my information to review my request. *",
                )}
              </span>
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCommissionnaireOpen(false)}>
                {text("Annuler", "Cancel")}
              </Button>
              <Button type="submit" disabled={isCommissionnaireSubmitting}>
                {isCommissionnaireSubmitting && <LoaderCircle className="size-4 animate-spin" />}
                {text("Envoyer ma demande", "Send my request")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
