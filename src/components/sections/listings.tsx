import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, Loader2, MapPin, SearchX } from "lucide-react";
import { searchProperties, type Property, type SearchPropertiesParams } from "@/lib/api";
import { PropertyCard, PropertyCardSkeleton } from "@/components/property/property-card";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

const FILTERS = ["Tous", "Vente", "Location", "Nouveautés", "Vérifiés"] as const;
const PAGE = 6;
const FILTER_KEYS: Record<string, string> = {
  Tous: "listings.all",
  Vente: "listings.sale",
  Location: "listings.rent",
  Nouveautés: "listings.new",
  Vérifiés: "listings.verified",
};

const PropertyMap = lazy(() =>
  import("@/components/map/property-map").then((module) => ({ default: module.PropertyMap })),
);

function MapPlaceholder() {
  const { t } = useI18n();
  return (
    <div className="grid h-[26rem] place-items-center rounded-2xl border border-border bg-muted/45 text-center lg:h-full">
      <div>
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary">
          <MapPin className="size-5" />
        </span>
        <p className="mt-3 text-sm font-semibold">{t("listings.map")}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t("properties.loading")}</p>
      </div>
    </div>
  );
}

export function Listings({ searchParams }: { searchParams: SearchPropertiesParams }) {
  const { language, t } = useI18n();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tous");
  const [visible, setVisible] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [mapVisible, setMapVisible] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const mapViewport = useRef<HTMLDivElement>(null);
  const { setPreviewProperty } = useApp();

  const { data, isLoading, error } = useQuery({
    queryKey: ["properties", language, searchParams],
    queryFn: () => searchProperties(searchParams),
    keepPreviousData: true,
    staleTime: 1000 * 60,
    retry: false,
  });

  const items = useMemo(() => data?.items ?? [], [data?.items]);

  const filtered = useMemo(() => {
    switch (filter) {
      case "Vente":
        return items.filter((p) => p.transaction === "vente");
      case "Location":
        return items.filter((p) => p.transaction === "location");
      case "Nouveautés":
        return items.filter((p) => p.isNew);
      case "Vérifiés":
        return items.filter((p) => p.verified);
      default:
        return items;
    }
  }, [filter, items]);

  useEffect(() => setVisible(PAGE), [filter, items.length]);

  useEffect(() => {
    const node = mapViewport.current;
    if (!node || mapVisible) return;
    if (typeof IntersectionObserver === "undefined") {
      setMapVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setMapVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "420px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mapVisible]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && visible < filtered.length && !loading && !isLoading) {
        setLoading(true);
        window.setTimeout(() => {
          setVisible((v) => Math.min(v + PAGE, filtered.length));
          setLoading(false);
        }, 600);
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, filtered.length, loading, isLoading]);

  const shown = filtered.slice(0, visible);

  return (
    <section id="annonces" className="bg-background py-20">
      <div className="section-shell">
        <div className="mb-8 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <p className="eyebrow mb-3">{t("listings.map")}</p>
            <h2 className="text-3xl font-extrabold sm:text-4xl">{t("listings.explore")}</h2>
            <p className="mt-3 max-w-xl text-base text-muted-foreground">
              {t("home.listingsSync")}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300",
                  filter === f
                    ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
                    : "border-border bg-surface hover:-translate-y-0.5 hover:border-primary hover:text-primary",
                )}
              >
                {t(FILTER_KEYS[f] ?? f)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0">
            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {Array.from({ length: 6 }, (_, index) => (
                  <PropertyCardSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <div className="grid place-items-center rounded-2xl border border-destructive/30 bg-destructive/5 p-12 text-center">
                <SearchX className="size-7 text-destructive" />
                <h3 className="mt-4 text-lg font-bold">{t("listings.searchError")}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t("listings.loadError")}</p>
              </div>
            ) : shown.length === 0 ? (
              <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-surface p-16 text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-primary-soft">
                  <SearchX className="size-7 text-primary" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{t("home.noProperty")}</h3>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  {t("home.noPropertyBody")}
                </p>
                <Button
                  className="mt-6"
                  onClick={() => setFilter("Tous")}
                  disabled={filter === "Tous"}
                >
                  <LayoutGrid /> {t("home.resetFilter")}
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {shown.map((p) => (
                  <PropertyCard key={p.id} property={p} onHover={setHovered} />
                ))}
                {loading ? (
                  <>
                    <PropertyCardSkeleton />
                    <PropertyCardSkeleton />
                  </>
                ) : null}
              </div>
            )}

            <div ref={sentinel} className="h-10" />

            {visible >= filtered.length && filtered.length > 0 ? (
              <p className="pt-2 text-center text-xs font-semibold text-muted-foreground">
                {language === "fr"
                  ? `Vous avez vu les ${filtered.length} annonces de cette sélection.`
                  : `You have seen all ${filtered.length} listings in this selection.`}
              </p>
            ) : loading ? (
              <p className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" /> {t("listings.loadingMore")}
              </p>
            ) : null}
          </div>

          <div ref={mapViewport} className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
            {mapVisible ? (
              <Suspense fallback={<MapPlaceholder />}>
                <PropertyMap
                  properties={filtered}
                  activeId={hovered}
                  onHoverProperty={setHovered}
                  onSelectProperty={setPreviewProperty}
                  className="h-[26rem] lg:h-full"
                />
              </Suspense>
            ) : (
              <MapPlaceholder />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
