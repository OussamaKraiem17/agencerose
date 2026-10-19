import {
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Ruler,
} from "lucide-react";
import placeholderImage from "@/assets/hero.jpg";
import { useI18n } from "@/i18n";
import { MediaPreview } from "@/components/listing/MediaPreview";
import type { PropertyDraftDetails } from "@/lib/api";

const TYPE_LABELS: Record<string, string> = {
  APARTMENT: "property.apartment",
  HOUSE: "property.house",
  VILLA: "property.villa",
  LAND: "property.land",
  OFFICE: "property.office",
  COMMERCIAL: "property.commercialSpace",
  LOT: "property.land",
  OTHER: "Bien immobilier",
};

interface PreviewCardProps {
  property: PropertyDraftDetails;
}

export function PreviewCard({ property }: PreviewCardProps) {
  const { t } = useI18n();
  const media = Array.isArray(property.media)
    ? property.media.flatMap((item) =>
        item.url ? [{ url: item.url, type: item.type ?? "PHOTO" }] : [],
      )
    : [];
  const gallery = media.length > 0 ? media : [{ url: placeholderImage, type: "PHOTO" }];
  const mainMedia = gallery[0] ?? { url: placeholderImage, type: "PHOTO" };
  const location = [property.neighborhood, property.commune, property.city, property.province]
    .filter(Boolean)
    .join(", ");
  const facts = [
    property.surfaceArea && { icon: Ruler, label: `${Number(property.surfaceArea)} m2` },
    property.bedrooms != null && {
      icon: BedDouble,
      label: `${property.bedrooms} ${t("chambre(s)")}`,
    },
    property.bathrooms != null && {
      icon: Bath,
      label: `${property.bathrooms} ${t("salle(s) de bain")}`,
    },
    property.yearBuilt && { icon: Calendar, label: `${t("Construit en")} ${property.yearBuilt}` },
  ].filter(Boolean) as Array<{ icon: typeof Ruler; label: string }>;

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="grid gap-1 sm:grid-cols-4 sm:grid-rows-2">
        <MediaPreview
          url={mainMedia.url}
          type={mainMedia.type}
          alt={t("Vue principale du bien")}
          className="h-72 w-full object-cover sm:col-span-2 sm:row-span-2 sm:h-full"
        />
        {gallery.slice(1, 5).map((item, index: number) => (
          <MediaPreview
            key={`${item.url}-${index}`}
            url={item.url}
            type={item.type}
            alt={`${t("Vue")} ${index + 2} ${t("du bien")}`}
            className="hidden h-40 w-full object-cover sm:block"
          />
        ))}
      </div>

      <div className="p-6 sm:p-10">
        {property.status === "PENDING_VERIFICATION" && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <Clock3 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">{t("En attente de vérification")}</p>
              <p className="mt-1 text-sm">
                {t("L'annonce reste privée pendant le contrôle de l'équipe AgenceRose.")}
              </p>
            </div>
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {t(TYPE_LABELS[property.type ?? "OTHER"] ?? "Bien immobilier")} ·{" "}
            {property.transactionType === "SALE" ? t("listings.sale") : t("listings.rent")}
          </span>
          {location && (
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {location}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold sm:text-3xl">{property.title}</h1>
        {property.buildingName ? (
          <p className="mt-1 text-sm text-muted-foreground">{property.buildingName}</p>
        ) : null}
        <p className="mt-2 text-3xl font-bold text-primary">
          {Number(property.price).toLocaleString("fr-FR")}{" "}
          {property.currency === "CDF" ? "FC" : "$"}
        </p>

        {facts.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {facts.map((fact) => (
              <span
                key={fact.label}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm"
              >
                <fact.icon className="h-4 w-4 text-primary" />
                {fact.label}
              </span>
            ))}
          </div>
        )}

        <h2 className="mt-10 text-lg font-semibold">{t("property.description")}</h2>
        <p className="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">
          {property.description || t("Aucune description renseignée.")}
        </p>

        {Array.isArray(property.amenities) && property.amenities.length > 0 && (
          <>
            <h2 className="mt-8 text-lg font-semibold">{t("Équipements et points forts")}</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {property.amenities.map((amenity: string) => (
                <li key={amenity} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {t(amenity)}
                </li>
              ))}
            </ul>
          </>
        )}

        {(property.agency || property.agent) && (
          <div className="mt-10 rounded-2xl border border-border bg-background p-5">
            <div className="flex items-center gap-3">
              {property.agency?.logoUrl ? (
                <img
                  src={property.agency.logoUrl}
                  alt=""
                  className="size-12 rounded-xl border object-cover"
                />
              ) : (
                <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Building2 className="size-5" />
                </span>
              )}
              <div>
                <p className="font-semibold">
                  {property.agency?.name ||
                    [property.agent?.user?.firstName, property.agent?.user?.lastName]
                      .filter(Boolean)
                      .join(" ")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {property.agency?.verificationStatus === "VERIFIED"
                    ? t("Agence vérifiée")
                    : t("Contact de l'annonce")}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {(property.agency?.publicPhone || property.agent?.user?.phone) && (
                <a
                  href={`tel:${property.agency?.publicPhone || property.agent?.user?.phone}`}
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  <Phone className="size-4" />{" "}
                  {property.agency?.publicPhone || property.agent?.user?.phone}
                </a>
              )}
              {(property.agency?.publicEmail || property.agent?.user?.email) && (
                <a
                  href={`mailto:${property.agency?.publicEmail || property.agent?.user?.email}`}
                  className="inline-flex items-center gap-2 text-primary hover:underline"
                >
                  <Mail className="size-4" />{" "}
                  {property.agency?.publicEmail || property.agent?.user?.email}
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
