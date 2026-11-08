import { useMemo } from "react";
import { Building2, Check, Image, MapPin, Video } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { InputCard } from "@/components/listing/InputCard";
import { SectionCard } from "@/components/listing/SectionCard";
import {
  AUTHORIZATION_DECLARATION,
  PROPERTY_TYPES,
  type AddressVisibility,
  type ListingDraft,
  type MarketingChannel,
  type SubmissionPartnerRole,
} from "@/data/listing";
import { useI18n } from "@/i18n";
import { formatPropertyPrice } from "@/lib/format";

const MARKETING_CHANNELS: Array<{ value: MarketingChannel; label: string }> = [
  { value: "WEBSITE", label: "Site web Agence Rose" },
  { value: "SOCIAL_MEDIA", label: "Instagram et réseaux sociaux" },
  { value: "DIGITAL_ADVERTISING", label: "Publicité digitale" },
  { value: "PROPERTY_PORTALS", label: "Portails immobiliers" },
  { value: "WHATSAPP", label: "WhatsApp aux clients potentiels" },
  { value: "CLIENT_BROCHURES", label: "Propositions et brochures clients" },
];

const PARTNER_ROLES: Array<{ value: SubmissionPartnerRole; label: string }> = [
  { value: "REALTOR", label: "Agent immobilier" },
  { value: "COMMISSIONNAIRE", label: "Commissionnaire" },
  { value: "AGENCY", label: "Agence" },
  { value: "OWNER_REPRESENTATIVE", label: "Représentant du propriétaire" },
  { value: "OTHER", label: "Autre" },
];

const ADDRESS_VISIBILITIES: Array<{
  value: AddressVisibility;
  label: string;
  description: string;
}> = [
  {
    value: "FULL_ADDRESS",
    label: "Adresse complète publiable",
    description: "L'adresse complète et le repère précis peuvent être affichés.",
  },
  {
    value: "NEIGHBORHOOD_ONLY",
    label: "Quartier ou zone uniquement",
    description: "Le quartier peut être affiché, sans rue ni position précise.",
  },
  {
    value: "CONFIDENTIAL",
    label: "Adresse confidentielle",
    description: "La commune, le quartier et l'adresse ne seront pas affichés.",
  },
];

const ENVIRONMENT_FEATURE_LABELS: Record<string, string> = {
  transports: "Transports à proximité",
  schools: "Écoles à proximité",
  shops: "Commerces à proximité",
  greenSpaces: "Espaces verts",
};

interface StepAuthorizationProps {
  draft: ListingDraft;
  onChange: (next: Partial<Pick<ListingDraft, "buildingName" | "submissionAuthorization">>) => void;
}

export function StepAuthorization({ draft, onChange }: StepAuthorizationProps) {
  const { t, language } = useI18n();
  const authorization = draft.submissionAuthorization;
  const propertyType = useMemo(
    () => PROPERTY_TYPES.find((type) => type.id === draft.propertyType),
    [draft.propertyType],
  );

  const updateAuthorization = (update: Partial<typeof authorization>) => {
    const updatesDeclaration = Object.keys(update).every(
      (field) => field === "declarationAccepted",
    );
    onChange({
      submissionAuthorization: {
        ...authorization,
        ...update,
        ...(updatesDeclaration ? {} : { declarationAccepted: false }),
      },
    });
  };

  const toggleMarketingChannel = (channel: MarketingChannel, checked: boolean) => {
    const selected = new Set(authorization.marketingChannels);
    if (checked) selected.add(channel);
    else selected.delete(channel);
    updateAuthorization({ marketingChannels: [...selected] });
  };

  const propertyLocation = [
    draft.avenue,
    draft.neighborhood,
    draft.commune,
    draft.city,
    draft.province,
  ]
    .filter(Boolean)
    .join(", ");
  const propertyAmenities = [
    ...draft.amenities,
    ...Object.entries(draft.features)
      .filter(([, enabled]) => enabled)
      .map(([name]) => ENVIRONMENT_FEATURE_LABELS[name] ?? name),
  ];

  return (
    <div>
      <SectionCard
        title="1. Informations du partenaire"
        hint="Ces coordonnées identifient la personne qui autorise la commercialisation."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <InputCard
            label="Nom complet"
            required
            value={authorization.fullName}
            onChange={(event) => updateAuthorization({ fullName: event.target.value })}
          />
          <InputCard
            label="Agence / société"
            value={authorization.agencyName}
            onChange={(event) => updateAuthorization({ agencyName: event.target.value })}
          />
          <InputCard
            label="Téléphone / WhatsApp"
            type="tel"
            required
            value={authorization.phone}
            onChange={(event) => updateAuthorization({ phone: event.target.value })}
          />
          <InputCard
            label="E-mail"
            type="email"
            required
            value={authorization.email}
            onChange={(event) => updateAuthorization({ email: event.target.value })}
          />
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="submission-partner-role">{t("Rôle")}</Label>
            <select
              id="submission-partner-role"
              value={authorization.role}
              onChange={(event) =>
                updateAuthorization({
                  role: event.target.value as SubmissionPartnerRole,
                })
              }
              className="h-12 w-full rounded-xl border border-border bg-card px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {PARTNER_ROLES.map((role) => (
                <option key={role.value} value={role.value}>
                  {t(role.label)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="2. Informations du bien"
        hint="Vérifiez les informations déjà saisies dans les étapes précédentes."
      >
        <div className="grid gap-4 rounded-2xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{t("Type et transaction")}</p>
              <p className="text-sm font-medium">
                {t(propertyType?.label ?? "Bien immobilier")} ·{" "}
                {t(draft.transaction === "location" ? "Location" : "Vente")}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{t("Localisation")}</p>
              <p className="break-words text-sm font-medium">
                {propertyLocation || t("Non renseignée")}
              </p>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t("Surface et chambres")}</p>
            <p className="text-sm font-medium">
              {draft.surfaceArea ? `${draft.surfaceArea} m²` : t("Surface non renseignée")}
              {draft.bedrooms != null ? ` · ${draft.bedrooms} ${t("chambre(s)")}` : ""}
              {draft.bathrooms != null ? ` · ${draft.bathrooms} ${t("salle(s) de bain")}` : ""}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t("Prix et disponibilité")}</p>
            <p className="text-sm font-medium">
              {formatPropertyPrice(draft, language)}
              {" · "}
              {t(
                draft.availableImmediately
                  ? "Disponible immédiatement"
                  : "Disponibilité à confirmer",
              )}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-muted-foreground">{t("Description")}</p>
            <p className="line-clamp-3 whitespace-pre-wrap text-sm">
              {[draft.description, draft.highlights].filter(Boolean).join("\n\n") ||
                t("Description non renseignée")}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-muted-foreground">{t("Prestations")}</p>
            <p className="text-sm">
              {propertyAmenities.length
                ? propertyAmenities.map((amenity) => t(amenity)).join(" · ")
                : t("Aucune prestation renseignée")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
            <span className="inline-flex items-center gap-1.5 text-sm">
              <Image className="size-4 text-primary" />
              {draft.photoUrls.length} {t("photo(s)")}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm">
              <Video className="size-4 text-primary" />
              {draft.videoUrls.length} {t("vidéo(s)")}
            </span>
          </div>
        </div>
        <div className="mt-5 max-w-xl">
          <InputCard
            label="Nom de l’immeuble ou de la résidence"
            value={draft.buildingName}
            onChange={(event) => onChange({ buildingName: event.target.value })}
          />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {t("Pour modifier les autres informations du bien, retournez aux étapes précédentes.")}
        </p>
      </SectionCard>

      <SectionCard
        title="3. Canaux de commercialisation autorisés"
        hint="Cochez chaque canal sur lequel Agence Rose est autorisée à diffuser l'annonce."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {MARKETING_CHANNELS.map((channel) => {
            const checked = authorization.marketingChannels.includes(channel.value);
            const id = `marketing-channel-${channel.value.toLowerCase()}`;
            return (
              <Label
                key={channel.value}
                htmlFor={id}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm shadow-sm transition-colors hover:border-primary/40"
              >
                <Checkbox
                  id={id}
                  checked={checked}
                  onCheckedChange={(value) => toggleMarketingChannel(channel.value, value === true)}
                />
                {t(channel.label)}
              </Label>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Visibilité publique du bien">
        <p className="mb-3 text-sm font-medium">
          {t("Agence Rose peut-elle afficher publiquement le nom de l’immeuble ?")}
        </p>
        <div className="flex flex-wrap gap-3">
          {[
            { value: true, label: "Oui" },
            { value: false, label: "Non" },
          ].map((choice) => (
            <Label
              key={String(choice.value)}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm"
            >
              <input
                type="radio"
                name="public-building-name"
                checked={authorization.publicBuildingNameAllowed === choice.value}
                onChange={() =>
                  updateAuthorization({
                    publicBuildingNameAllowed: choice.value,
                  })
                }
                className="size-4 accent-primary"
              />
              {t(choice.label)}
            </Label>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Visibilité de l’adresse">
        <div className="space-y-3">
          {ADDRESS_VISIBILITIES.map((option) => (
            <Label
              key={option.value}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <input
                type="radio"
                name="address-visibility"
                checked={authorization.addressVisibility === option.value}
                onChange={() => updateAuthorization({ addressVisibility: option.value })}
                className="mt-0.5 size-4 accent-primary"
              />
              <span>
                <span className="block text-sm font-medium">{t(option.label)}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {t(option.description)}
                </span>
              </span>
            </Label>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="DÉCLARATION ET AUTORISATION"
        hint="Cette déclaration est obligatoire pour envoyer le bien à Agence Rose."
      >
        <ol className="list-decimal space-y-3 rounded-2xl border border-border bg-muted/30 p-5 pl-10 text-sm leading-relaxed text-muted-foreground">
          {AUTHORIZATION_DECLARATION.map((clause) => (
            <li key={clause}>{t(clause)}</li>
          ))}
        </ol>
        <Label
          htmlFor="submission-authorization-accepted"
          className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed"
        >
          <Checkbox
            id="submission-authorization-accepted"
            checked={authorization.declarationAccepted}
            onCheckedChange={(value) =>
              updateAuthorization({ declarationAccepted: value === true })
            }
            className="mt-0.5"
          />
          <span>
            <span className="font-semibold">
              {t(
                "Je confirme l’exactitude de ces déclarations et autorise Agence Rose à commercialiser ce bien selon les choix ci-dessus.",
              )}
              <span className="text-destructive"> *</span>
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              {t("Vous devez cocher cette case avant de pouvoir envoyer votre annonce.")}
            </span>
          </span>
        </Label>
        {authorization.declarationAccepted ? (
          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="size-4 text-primary" />
            {t("Votre accord sera enregistré avec la date et la version de la déclaration.")}
          </p>
        ) : null}
      </SectionCard>
    </div>
  );
}
