import "mapbox-gl/dist/mapbox-gl.css";

import { useEffect, useMemo, useRef, useState } from "react";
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
          setMapError("Mapbox n'est pas disponible dans ce navigateur.");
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
            setMapError(
              "Token Mapbox invalide. Configurez VITE_MAPBOX_TOKEN pour afficher la carte.",
            );
          }
        });
        mapRef.current = map;
        (map as any).__resizeObserver = resizeObserver;
      })
      .catch(() => setMapError("Mapbox n'a pas pu être chargé."));
    return () => {
      cancelled = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.__resizeObserver?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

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
        el.textContent = formatPrice(property.price, property.transaction).replace(" /mois", "");
        el.setAttribute(
          "aria-label",
          `${property.title} — ${formatPrice(property.price, property.transaction)}`,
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
  }, [mapReady, validProperties, onHoverProperty]);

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
      aria-label="Carte des biens disponibles"
    >
      <img
        src={staticMapUrl(fallbackCenter, validProperties.length === 1 ? 13 : 11)}
        alt="Carte des biens disponibles à Kinshasa"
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
                aria-label="Fermer la fiche"
                onClick={() => setSelected(null)}
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-surface/90 text-sm font-bold"
              >
                ×
              </button>
              <button
                type="button"
                aria-label="Ajouter aux favoris"
                onClick={() =>
                  requireAuth(() => {
                    toggleFavorite(selected.id);
                    toast.success("Favoris mis à jour");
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
                {formatPrice(selected.price, selected.transaction)}
              </p>
              <p className="mt-0.5 line-clamp-1 text-sm font-semibold">{selected.title}</p>
              <div className="mt-2 flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="size-3.5" /> {selected.surface} m²
                </span>
                {selected.rooms > 0 && (
                  <span className="flex items-center gap-1.5">
                    <BedDouble className="size-3.5" /> {selected.rooms} pièces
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
                Ouvrir l'annonce
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div className="absolute right-3 top-3 z-30 flex flex-col gap-2">
        <button
          type="button"
          aria-label="Recentrer sur les résultats"
          onClick={recenter}
          className="grid size-9 place-items-center rounded-xl bg-surface shadow-[var(--shadow-soft)] hover:text-primary"
        >
          <Crosshair className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Passer la carte en mode sombre"
          onClick={() => setTheme((value) => (value === "light" ? "dark" : "light"))}
          className="grid size-9 place-items-center rounded-xl bg-surface shadow-[var(--shadow-soft)] hover:text-primary"
        >
          {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </button>
        <button
          type="button"
          aria-label={fullscreen ? "Quitter le plein écran" : "Afficher en plein écran"}
          onClick={() => setFullscreen((value) => !value)}
          className="grid size-9 place-items-center rounded-xl bg-surface shadow-[var(--shadow-soft)] hover:text-primary"
        >
          {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
        </button>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-surface/85 px-3 py-1 text-[10px] font-semibold text-muted-foreground backdrop-blur-md">
        {properties.length} biens sur la carte
      </div>
    </div>
  );
}

export function MapboxLocationPreview({ className }: { className?: string }) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let map: any;
    let resizeObserver: ResizeObserver | undefined;
    let cancelled = false;
    void import("mapbox-gl").then(({ default: mapboxgl }) => {
      if (
        cancelled ||
        !node.current ||
        !MAPBOX_TOKEN ||
        MAPBOX_TOKEN.startsWith("pk.test-") ||
        !mapboxgl.supported()
      ) return;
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
        resizeMap();
        requestAnimationFrame(resizeMap);
      });
      new mapboxgl.Marker({ color: "#d946ef" }).setLngLat(KINSHASA).addTo(map);
    });
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      map?.remove();
    };
  }, []);
  return (
    <div
      className={cn("relative h-64 overflow-hidden rounded-2xl border border-border bg-muted", className)}
      aria-label="Carte Mapbox de la localisation approximative"
    >
      <img
        src={staticMapUrl(KINSHASA, 11, "d946ef")}
        alt="Localisation approximative à Kinshasa"
        className="absolute inset-0 size-full object-cover"
      />
      <div ref={node} className="absolute inset-0 size-full" />
    </div>
  );
}
