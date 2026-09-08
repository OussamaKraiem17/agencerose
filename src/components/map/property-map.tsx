import "mapbox-gl/dist/mapbox-gl.css";

import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Crosshair,
  Heart,
  Maximize,
  Maximize2,
  Minimize,
  Moon,
  Sun,
  BedDouble,
  MapPin,
} from "lucide-react";
import type { Property } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useApp } from "@/context/app-context";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useI18n } from "@/i18n";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "pk.test-agence-rose-mapbox-token";
const KINSHASA: [number, number] = [15.3092, -4.325];

function staticMapUrl(center: [number, number], zoom: number, color = "e30613") {
  return `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+${color}(${center[0]},${center[1]})/${center[0]},${center[1]},${zoom}/1200x800@2x?access_token=${encodeURIComponent(MAPBOX_TOKEN)}`;
}

function coordinates(property: Property, index: number): [number, number] {
  const lng = Number(property.lng);
  const lat = Number(property.lat);
  if (Number.isFinite(lng) && Number.isFinite(lat) && (lng !== 0 || lat !== 0)) return [lng, lat];
  return [
    KINSHASA[0] + ((index % 5) - 2) * 0.015,
    KINSHASA[1] + (Math.floor(index / 5) - 1) * 0.015,
  ];
}

export function PropertyMap({
  properties,
  activeId,
  onHoverProperty,
  onSelectProperty,
  className,
}: {
  properties: Property[];
  activeId?: string | null;
  onHoverProperty?: (id: string | null) => void;
  onSelectProperty?: (p: Property) => void;
  className?: string;
}) {
  const mapNode = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [fullscreen, setFullscreen] = useState(false);
  const [selected, setSelected] = useState<Property | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const { isFavorite, toggleFavorite, requireAuth } = useApp();
  const { language, t } = useI18n();
  const validProperties = useMemo(() => properties.filter(Boolean), [properties]);
  const fallbackCenter = useMemo<[number, number]>(
    () => (validProperties[0] ? coordinates(validProperties[0], 0) : KINSHASA),
    [validProperties],
  );

  useEffect(() => {
    let cancelled = false;
    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (cancelled || !mapNode.current || mapRef.current) return;
        if (!MAPBOX_TOKEN || MAPBOX_TOKEN.startsWith("pk.test-") || !mapboxgl.supported()) {
          setMapError(t("map.unavailable"));
          return;
        }
        mapboxgl.accessToken = MAPBOX_TOKEN;
        const map = new mapboxgl.Map({
          container: mapNode.current,
          style:
            theme === "dark"
              ? "mapbox://styles/mapbox/dark-v11"
              : "mapbox://styles/mapbox/streets-v12",
          center: KINSHASA,
          zoom: 10.5,
          attributionControl: true,
        });
        const resizeMap = () => map.resize();
        const resizeObserver = new ResizeObserver(resizeMap);
        resizeObserver.observe(mapNode.current);
        map.once("load", () => {
          if (cancelled) return;
          setMapError(null);
          setMapReady(true);
          resizeMap();
          requestAnimationFrame(resizeMap);
        });
        map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), "top-left");
        map.addControl(
          new mapboxgl.GeolocateControl({
            positionOptions: { enableHighAccuracy: true },
            trackUserLocation: false,
          }),
          "top-left",
        );
        map.on("error", (event: any) => {
          if (event?.error?.status === 401 || /token/i.test(event?.error?.message ?? "")) {
            setMapError(t("map.invalidToken"));
          }
        });
        mapRef.current = map;
        (map as any).__resizeObserver = resizeObserver;
      })
      .catch(() => setMapError(t("map.loadFailed")));
    return () => {
      cancelled = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.__resizeObserver?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, [t, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setStyle(
      theme === "dark" ? "mapbox://styles/mapbox/dark-v11" : "mapbox://styles/mapbox/streets-v12",
    );
  }, [mapReady, theme]);

  useEffect(() => {
    let cancelled = false;
    void import("mapbox-gl").then(({ default: mapboxgl }) => {
      if (cancelled || !mapReady || !mapRef.current) return;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = validProperties.map((property, index) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className =
          "rounded-full border border-white bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-lg transition-transform hover:scale-105";
        el.textContent = formatPrice(property.price, property.transaction, language)
          .replace(" /mois", "")
          .replace(" /month", "");
        el.setAttribute(
          "aria-label",
          `${property.title} — ${formatPrice(property.price, property.transaction, language)}`,
        );
        el.addEventListener("mouseenter", () => onHoverProperty?.(property.id));
        el.addEventListener("mouseleave", () => onHoverProperty?.(null));
        el.addEventListener("click", () => setSelected(property));
        return new mapboxgl.Marker({ element: el, anchor: "bottom" })
          .setLngLat(coordinates(property, index))
          .addTo(mapRef.current);
      });
      if (validProperties.length > 1) {
        const bounds = new mapboxgl.LngLatBounds();
        validProperties.forEach((property, index) => bounds.extend(coordinates(property, index)));
        mapRef.current.fitBounds(bounds, { padding: 64, maxZoom: 13, duration: 600 });
      } else if (validProperties[0]) {
        mapRef.current.flyTo({
          center: coordinates(validProperties[0], 0),
          zoom: 12,
          duration: 500,
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [language, mapReady, validProperties, onHoverProperty]);

  useEffect(() => {
    if (activeId) {
      const index = validProperties.findIndex((property) => property.id === activeId);
      if (index >= 0)
        mapRef.current?.flyTo({
          center: coordinates(validProperties[index]!, index),
          zoom: 13,
          duration: 450,
        });
    }
  }, [activeId, validProperties]);

  useEffect(() => {
    if (fullscreen) window.setTimeout(() => mapRef.current?.resize(), 50);
  }, [fullscreen]);

  const recenter = () => {
    if (!mapRef.current) return;
    if (validProperties.length > 1) {
      void import("mapbox-gl").then(({ default: mapboxgl }) => {
        const bounds = new mapboxgl.LngLatBounds();
        validProperties.forEach((property, index) => bounds.extend(coordinates(property, index)));
        mapRef.current.fitBounds(bounds, { padding: 64, maxZoom: 13, duration: 600 });
      });
    } else
      mapRef.current.flyTo({
        center: validProperties[0] ? coordinates(validProperties[0], 0) : KINSHASA,
        zoom: 10.5,
        duration: 500,
      });
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border shadow-[var(--shadow-card)]",
        fullscreen && "fixed inset-3 z-60 rounded-3xl",
        className,
      )}
      role="region"
      aria-label={t("map.availableProperties")}
    >
      <img
        src={staticMapUrl(fallbackCenter, validProperties.length === 1 ? 13 : 11)}
        alt={t("map.availablePropertiesKinshasa")}
        className="absolute inset-0 size-full object-cover"
      />
      <div ref={mapNode} className="absolute inset-0 size-full" />
      {mapError && (
        <div className="absolute inset-x-4 top-4 z-20 rounded-xl border border-warning/40 bg-background/95 p-3 text-xs text-warning-foreground shadow-lg">
          {mapError}
        </div>
      )}
      <AnimatePresence>
        {selected && !mapError ? (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="absolute bottom-4 left-1/2 z-40 w-[min(22rem,calc(100%-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-lift)]"
          >
            <div className="relative">
              <img
                src={selected.images[0]}
                alt={selected.title}
                loading="lazy"
                className="h-36 w-full object-cover"
              />
              <button
                type="button"
                aria-label={t("map.closeDetails")}
                onClick={() => setSelected(null)}
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-surface/90 text-sm font-bold"
              >
                ×
              </button>
              <button
                type="button"
                aria-label={t("property.addFavorite")}
                onClick={() =>
                  requireAuth(() => {
                    toggleFavorite(selected.id);
                    toast.success(t("property.favoriteUpdated"));
                  })
                }
                className="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-surface/90"
              >
                <Heart
                  className={cn("size-4", isFavorite(selected.id) && "fill-primary text-primary")}
                />
              </button>
            </div>
            <div className="p-4">
              <p className="font-display text-lg font-extrabold">
                {formatPrice(selected.price, selected.transaction, language)}
              </p>
              <p className="mt-0.5 line-clamp-1 text-sm font-semibold">{selected.title}</p>
              <div className="mt-2 flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="size-3.5" /> {selected.surface} m²
                </span>
                {selected.rooms > 0 && (
                  <span className="flex items-center gap-1.5">
                    <BedDouble className="size-3.5" /> {selected.rooms} {t("map.rooms")}
                  </span>
                )}
              </div>
              <Button
                size="sm"
                className="mt-3 w-full"
                onClick={() => {
                  onSelectProperty?.(selected);
                  setSelected(null);
                }}
              >
                {t("property.openListing")}
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div className="absolute right-3 top-3 z-30 flex flex-col gap-2">
        <button
          type="button"
          aria-label={t("map.recenter")}
          onClick={recenter}
          className="grid size-9 place-items-center rounded-xl bg-surface shadow-[var(--shadow-soft)] hover:text-primary"
        >
          <Crosshair className="size-4" />
        </button>
        <button
          type="button"
          aria-label={t("map.darkMode")}
          onClick={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
          className="grid size-9 place-items-center rounded-xl bg-surface shadow-[var(--shadow-soft)] hover:text-primary"
        >
          {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </button>
        <button
          type="button"
          aria-label={fullscreen ? t("map.exitFullscreen") : t("map.fullscreen")}
          onClick={() => setFullscreen((value) => !value)}
          className="grid size-9 place-items-center rounded-xl bg-surface shadow-[var(--shadow-soft)] hover:text-primary"
        >
          {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-surface/85 px-3 py-1 text-[10px] font-semibold text-muted-foreground backdrop-blur-md">
        {properties.length} {t("home.propertiesOnMap")}
      </div>
    </div>
  );
}

export type MapboxLocationValue = {
  province: string;
  city: string;
  commune: string;
  neighborhood: string;
  avenue: string;
  latitude?: number;
  longitude?: number;
};

type MapboxLocationPreviewProps = {
  value: MapboxLocationValue;
  onChange: (next: Partial<MapboxLocationValue>) => void;
  className?: string;
};

function contextText(feature: any, prefixes: string[]) {
  const entries = [feature, ...(feature.context ?? [])];
  const match = entries.find((entry) => prefixes.some((prefix) => entry.id?.startsWith(prefix)));
  return match?.text ?? "";
}

export function mapboxFeatureLocation(feature: any): Partial<MapboxLocationValue> {
  const street = feature.place_type?.includes("address")
    ? [feature.address, feature.text].filter(Boolean).join(" ")
    : "";
  const [longitude, latitude] = feature.center ?? [];
  const province = contextText(feature, ["region."]);
  const place = contextText(feature, ["place.", "locality."]);
  const district = contextText(feature, ["district.", "locality."]);
  const neighborhood = contextText(feature, ["neighborhood."]);
  const isKinshasa = province.toLowerCase() === "kinshasa";
  return {
    ...(Number.isFinite(longitude) && Number.isFinite(latitude) && { longitude, latitude }),
    ...(province && { province }),
    ...(isKinshasa ? { city: "Kinshasa" } : place && { city: place }),
    ...(isKinshasa && place ? { commune: place } : district && { commune: district }),
    ...(neighborhood && { neighborhood }),
    ...(street && { avenue: street }),
  };
}

export function MapboxLocationPreview({ value, onChange, className }: MapboxLocationPreviewProps) {
  const node = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const mapLoaded = useRef(false);
  const locationRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  locationRef.current = value;
  onChangeRef.current = onChange;

  const moveTo = (longitude: number, latitude: number, zoom = 15) => {
    const map = mapRef.current;
    if (!map) return;
    markerRef.current?.setLngLat([longitude, latitude]);
    if (!markerRef.current) return;
    map.flyTo({ center: [longitude, latitude], zoom, duration: 700, essential: true });
  };

  useEffect(() => {
    let map: any;
    let resizeObserver: ResizeObserver | undefined;
    let cancelled = false;
    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (
          cancelled ||
          !node.current ||
          !MAPBOX_TOKEN ||
          MAPBOX_TOKEN.startsWith("pk.test-") ||
          !mapboxgl.supported()
        )
          return;
        mapboxgl.accessToken = MAPBOX_TOKEN;
        map = new mapboxgl.Map({
          container: node.current,
          style: "mapbox://styles/mapbox/streets-v12",
          center: KINSHASA,
          zoom: 11,
        });
        const resizeMap = () => map.resize();
        resizeObserver = new ResizeObserver(resizeMap);
        resizeObserver.observe(node.current);
        map.once("load", () => {
          if (cancelled) return;
          mapLoaded.current = true;
          resizeMap();
          requestAnimationFrame(resizeMap);
          const { longitude, latitude } = locationRef.current;
          if (Number.isFinite(longitude) && Number.isFinite(latitude)) {
            moveTo(longitude!, latitude!);
          }
        });
        markerRef.current = new mapboxgl.Marker({ color: "#d946ef" })
          .setLngLat(KINSHASA)
          .addTo(map);
        mapRef.current = map;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      mapLoaded.current = false;
      resizeObserver?.disconnect();
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  const addressQuery = [
    value.avenue,
    value.neighborhood,
    value.commune,
    value.city,
    value.province,
    "RDC",
  ]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    if (!mapLoaded.current) return;
    if (Number.isFinite(value.longitude) && Number.isFinite(value.latitude)) {
      moveTo(value.longitude!, value.latitude!, 15);
    }
  }, [value.latitude, value.longitude]);

  useEffect(() => {
    if (addressQuery.length < 5) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(addressQuery)}.json?access_token=${encodeURIComponent(MAPBOX_TOKEN)}&country=cd&proximity=${KINSHASA[0]},${KINSHASA[1]}&limit=1&language=fr`;
      void fetch(url, { signal: controller.signal })
        .then((response) =>
          response.ok ? response.json() : Promise.reject(new Error("Geocoding failed")),
        )
        .then((data) => {
          const [longitude, latitude] = data.features?.[0]?.center ?? [];
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
          onChangeRef.current({ longitude, latitude });
          moveTo(longitude, latitude, 15);
        })
        .catch((error) => {
          if (error.name !== "AbortError") console.warn("[Mapbox] geocoding impossible", error);
        });
    }, 700);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [addressQuery]);

  const handleMapClick = (event: MouseEvent<HTMLDivElement>) => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const point = [event.clientX - bounds.left, event.clientY - bounds.top] as [number, number];
    const { lng, lat } = map.unproject(point);
    moveTo(lng, lat);
    onChangeRef.current({ longitude: lng, latitude: lat });
    setLocationStatus("Recherche de l'adresse...");
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${encodeURIComponent(MAPBOX_TOKEN)}&language=fr&types=address,neighborhood,district,locality,place,region`;
    void fetch(url)
      .then((response) =>
        response.ok ? response.json() : Promise.reject(new Error("Reverse geocoding failed")),
      )
      .then((data) => {
        const feature = data.features?.[0];
        onChangeRef.current(
          feature
            ? { ...mapboxFeatureLocation(feature), longitude: lng, latitude: lat }
            : { longitude: lng, latitude: lat },
        );
        setLocationStatus(feature ? "Adresse sélectionnée" : "Coordonnées sélectionnées");
      })
      .catch(() => {
        setLocationStatus("Coordonnées sélectionnées (adresse introuvable)");
        toast.error("Impossible de retrouver cette adresse. Les coordonnées ont été conservées.");
      });
  };

  return (
    <div
      className={cn(
        "relative h-64 overflow-hidden rounded-2xl border border-border bg-muted",
        className,
      )}
      aria-label="Carte Mapbox de la localisation approximative"
    >
      <img
        src={staticMapUrl(
          Number.isFinite(value.longitude) && Number.isFinite(value.latitude)
            ? [value.longitude!, value.latitude!]
            : KINSHASA,
          Number.isFinite(value.longitude) && Number.isFinite(value.latitude) ? 15 : 11,
          "d946ef",
        )}
        alt="Localisation du bien"
        className="absolute inset-0 size-full object-cover"
      />
      <div ref={node} onClick={handleMapClick} className="absolute inset-0 size-full" />
      {locationStatus ? (
        <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg bg-surface/90 px-3 py-1.5 text-xs font-semibold shadow-sm backdrop-blur">
          {locationStatus}
        </div>
      ) : null}
    </div>
  );
}
