import { useState } from "react";
import { motion } from "motion/react";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Heart,
  Images,
  Maximize2,
  MapPin,
  Zap,
} from "lucide-react";
import type { Property } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { toast } from "sonner";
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
  layout = "grid",
  onHover,
}: {
  property: Property;
  layout?: "grid" | "row";
  onHover?: (id: string | null) => void;
}) {
  const [index, setIndex] = useState(0);
  const { isFavorite, toggleFavorite, requireAuth, setPreviewProperty } = useApp();
  const { language, t } = useI18n();
  const fav = isFavorite(property.id);
  const images = property.images;

  const move = (dir: 1 | -1) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((i) => (i + dir + images.length) % images.length);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
      onClick={() => setPreviewProperty(property)}
      className={cn(
        "group hover-lift relative cursor-pointer overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]",
        layout === "row" && "grid sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          layout === "grid" ? "aspect-[4/3]" : "aspect-[4/3] sm:aspect-auto",
        )}
      >
        <img
          src={images[index]}
          alt={`${property.type} — ${property.title}`}
          loading="lazy"
          width={1280}
          height={960}
          className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 card-media-overlay" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-ink/75 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-foreground backdrop-blur-md">
            {property.transaction === "location"
              ? t("property.forRent")
              : property.transaction === "Neuf"
                ? t("property.newDevelopment")
                : property.transaction === "Commercial"
                  ? t("property.commercial")
                  : t("property.forSale")}
          </span>
          {property.isNew ? (
            <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
              {t("property.new")}
            </span>
          ) : null}
          {property.verified ? (
            <span className="flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-bold text-success-foreground">
              <BadgeCheck className="size-3" /> {t("property.verified")}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          aria-label={fav ? t("property.removeFavorite") : t("property.addFavorite")}
          aria-pressed={fav}
          onClick={(e) => {
            e.stopPropagation();
            requireAuth(() => {
              toggleFavorite(property.id);
              toast.success(fav ? t("property.favoriteRemoved") : t("property.favoriteAdded"));
            });
          }}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-surface/90 text-foreground shadow-[var(--shadow-soft)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:text-primary"
        >
          <Heart className={cn("size-4 transition-all", fav && "fill-primary text-primary")} />
        </button>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={t("property.previousPhoto")}
              onClick={move(-1)}
              className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-surface/85 text-foreground opacity-0 shadow-[var(--shadow-soft)] transition-all duration-300 group-hover:opacity-100 hover:scale-110"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label={t("property.nextPhoto")}
              onClick={move(1)}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-surface/85 text-foreground opacity-0 shadow-[var(--shadow-soft)] transition-all duration-300 group-hover:opacity-100 hover:scale-110"
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {images.map((img, i) => (
                <span
                  key={img}
                  className={cn(
                    "h-1.5 rounded-full bg-ink-foreground/50 transition-all duration-300",
                    i === index ? "w-5 bg-ink-foreground" : "w-1.5",
                  )}
                />
              ))}
            </div>
          </>
        ) : null}

        <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-ink/70 px-2 py-1 text-[11px] font-semibold text-ink-foreground backdrop-blur-md">
          <Images className="size-3" /> {images.length}
        </span>
      </div>

      <div className="flex flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-xl font-extrabold tracking-tight">
            {formatPrice(property.price, property.transaction, language)}
          </p>
          <span className="shrink-0 rounded-lg bg-accent px-2 py-1 text-[11px] font-bold text-accent-foreground">
            {t(PROPERTY_TYPE_KEYS[property.type])}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-1 text-[15px] font-bold">{property.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {property.district}, {property.city}
          </span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs font-semibold text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Maximize2 className="size-3.5" /> {property.surface} m²
          </span>
          {property.bedrooms > 0 ? (
            <span className="flex items-center gap-1.5">
              <BedDouble className="size-3.5" /> {property.bedrooms} {t("property.bedroomsShort")}
            </span>
          ) : null}
          {property.bathrooms > 0 ? (
            <span className="flex items-center gap-1.5">
              <Bath className="size-3.5" /> {property.bathrooms} {t("property.bathroomsShort")}
            </span>
          ) : null}
          <span className="flex items-center gap-1.5">
            <Zap className="size-3.5" /> {t("property.energyRating")} {property.energy}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <Logo compact />
          <Button
            size="sm"
            variant="soft"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewProperty(property);
            }}
          >
            {t("property.viewDetails")}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)]">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-1/2 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-2/5 animate-pulse rounded-full bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}
