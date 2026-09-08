import { Bath, BedDouble, CheckCircle2, Heart, MapPin, Maximize2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Pill } from "@/features/account/components/status-badge";
import type { Property } from "@/lib/api";
import { useI18n } from "@/i18n";

const PROPERTY_TYPE_KEYS: Record<Property["type"], string> = {
  Appartement: "property.apartment",
  Maison: "property.house",
  Villa: "property.villa",
  Studio: "property.studio",
  Terrain: "property.land",
  Bureau: "property.office",
  "Local commercial": "property.commercialSpace",
  Autre: "property.other",
};

export function PropertyCard({
  property,
  favorite = false,
  onToggleFavorite,
}: {
  property: Property;
  favorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}) {
  const { language, t } = useI18n();
  const price = new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-US", {
    maximumFractionDigits: 0,
  }).format(property.price);
  const formattedPrice = `${price} $${property.transaction === "location" ? (language === "fr" ? " /mois" : " /month") : ""}`;
  return (
    <article className="overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-soft)] transition-shadow hover:shadow-lg">
      <div className="relative">
        <img
          src={property.images[0]}
          alt={property.title}
          loading="lazy"
          width={1200}
          height={800}
          className="h-52 w-full object-cover"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <Pill className="bg-foreground/80 text-background">
            {property.transaction === "location"
              ? t("property.forRent")
              : property.transaction === "Neuf"
                ? t("property.newDevelopment")
                : property.transaction === "Commercial"
                  ? t("property.commercial")
                  : t("property.forSale")}
          </Pill>
          {property.isNew && (
            <Pill className="bg-primary text-primary-foreground">{t("property.new")}</Pill>
          )}
          {property.verified && (
            <Pill className="bg-success text-success-foreground">
              <CheckCircle2 className="h-3 w-3" /> {t("property.verified")}
            </Pill>
          )}
        </div>
        <button
          type="button"
          aria-label={favorite ? t("property.removeFavorite") : t("property.addFavorite")}
          onClick={() => onToggleFavorite?.(property.id)}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-background/90 shadow-[var(--shadow-card)] transition-transform hover:scale-105"
        >
          <Heart
            className={cn(
              "h-5 w-5",
              favorite ? "fill-primary text-primary" : "text-muted-foreground",
            )}
          />
        </button>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xl font-extrabold">{formattedPrice}</p>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            {t(PROPERTY_TYPE_KEYS[property.type])}
          </span>
        </div>
        <h3 className="text-base font-bold leading-snug">{property.title}</h3>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-primary" />
          {property.district}, {property.city}
        </p>
        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Maximize2 className="h-4 w-4" /> {property.surface} m²
          </span>
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <BedDouble className="h-4 w-4" /> {property.bedrooms} {t("property.bedroomsShort")}
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <Bath className="h-4 w-4" /> {property.bathrooms} {t("property.bathroomsShort")}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Zap className="h-4 w-4" /> {t("property.energyRating")} {property.energy}
          </span>
        </div>
      </div>
    </article>
  );
}

export function PropertyMiniCard({ property }: { property: Property }) {
  const { language } = useI18n();
  const price = new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-US", {
    maximumFractionDigits: 0,
  }).format(property.price);
  return (
    <div className="flex items-center gap-3">
      <img
        src={property.images[0]}
        alt={property.title}
        loading="lazy"
        width={1200}
        height={800}
        className="h-16 w-20 shrink-0 rounded-xl object-cover"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{property.title}</p>
        <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          {property.district}, {property.city}
        </p>
        <p className="text-xs font-semibold text-primary">
          {price} $
          {property.transaction === "location" ? (language === "fr" ? " /mois" : " /month") : ""}
        </p>
      </div>
    </div>
  );
}
