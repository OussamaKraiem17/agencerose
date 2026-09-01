import "mapbox-gl/dist/mapbox-gl.css";

import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapboxMap, MapMouseEvent, Marker as MapboxMarker } from "mapbox-gl";
import { LoaderCircle, MapPinned, Search } from "lucide-react";
import { toast } from "sonner";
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
import { Slider } from "@/components/ui/slider";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "pk.test-agence-rose-mapbox-token";
const KINSHASA: [number, number] = [15.3092, -4.325];

export type PreferredLocationValue = {
  label: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
};

type PreferredLocationPickerProps = {
  value: PreferredLocationValue;
  onChange: (value: PreferredLocationValue) => void;
};

function radiusFeature(
  longitude: number,
  latitude: number,
  radiusKm: number,
): GeoJSON.Feature<GeoJSON.Polygon> {
  const earthRadiusKm = 6371;
  const latitudeRadians = (latitude * Math.PI) / 180;
  const longitudeRadians = (longitude * Math.PI) / 180;
  const angularDistance = radiusKm / earthRadiusKm;
  const coordinates = Array.from({ length: 73 }, (_, index) => {
    const bearing = (index / 72) * Math.PI * 2;
    const pointLatitude = Math.asin(
      Math.sin(latitudeRadians) * Math.cos(angularDistance) +
        Math.cos(latitudeRadians) * Math.sin(angularDistance) * Math.cos(bearing),
    );
    const pointLongitude =
      longitudeRadians +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(latitudeRadians),
        Math.cos(angularDistance) - Math.sin(latitudeRadians) * Math.sin(pointLatitude),
      );
    return [(pointLongitude * 180) / Math.PI, (pointLatitude * 180) / Math.PI];
  });
  return {
    type: "Feature" as const,
    properties: {},
    geometry: { type: "Polygon" as const, coordinates: [coordinates] },
  };
}

function featureLabel(feature?: { place_name?: unknown; text?: unknown }) {
  const placeName = String(feature?.place_name ?? feature?.text ?? "");
  return placeName
    .replace(/, R[eé]publique d[eé]mocratique du Congo$/i, "")
    .replace(/, Democratic Republic of the Congo$/i, "")
    .trim();
}

function PreferredLocationMap({
  value,
  onSelectPoint,
}: {
  value: PreferredLocationValue;
  onSelectPoint: (longitude: number, latitude: number) => void;
}) {
  const node = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const markerRef = useRef<MapboxMarker | null>(null);
  const valueRef = useRef(value);
  const onSelectPointRef = useRef(onSelectPoint);
  const [error, setError] = useState<string | null>(null);
  valueRef.current = value;
  onSelectPointRef.current = onSelectPoint;

  useEffect(() => {
    let map: MapboxMap | undefined;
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
        ) {
          setError("Carte Mapbox indisponible.");
          return;
        }
        mapboxgl.accessToken = MAPBOX_TOKEN;
        const current = valueRef.current;
        const hasPoint = Number.isFinite(current.longitude) && Number.isFinite(current.latitude);
        const center: [number, number] = hasPoint
          ? [current.longitude!, current.latitude!]
          : KINSHASA;
        map = new mapboxgl.Map({
          container: node.current,
          style: "mapbox://styles/mapbox/streets-v12",
          center,
          zoom: hasPoint ? 11 : 10,
        });
        map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
        map.addControl(
          new mapboxgl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }),
          "top-right",
        );
        const marker = new mapboxgl.Marker({ color: "#e30613", draggable: true })
          .setLngLat(center)
          .addTo(map);
        marker.on("dragend", () => {
          const point = marker.getLngLat();
          onSelectPointRef.current(point.lng, point.lat);
        });
        map.on("click", (event: MapMouseEvent) => {
          marker.setLngLat(event.lngLat);
          onSelectPointRef.current(event.lngLat.lng, event.lngLat.lat);
        });
        map.once("load", () => {
          if (cancelled) return;
          map.addSource("preferred-radius", {
            type: "geojson",
            data: hasPoint
              ? radiusFeature(center[0], center[1], current.radiusKm ?? 5)
              : ({ type: "FeatureCollection", features: [] } as GeoJSON.FeatureCollection),
          });
          map.addLayer({
            id: "preferred-radius-fill",
            type: "fill",
            source: "preferred-radius",
            paint: { "fill-color": "#e30613", "fill-opacity": 0.16 },
          });
          map.addLayer({
            id: "preferred-radius-line",
            type: "line",
            source: "preferred-radius",
            paint: { "line-color": "#e30613", "line-width": 2 },
          });
          // Radix animates the dialog from a hidden/zero-sized state. Mapbox
          // needs a resize after that transition or its canvas can stay blank.
          requestAnimationFrame(() => map?.resize());
          window.setTimeout(() => map?.resize(), 180);
        });
        map.on("error", (event) => {
          const message = event.error?.message?.toLowerCase() ?? "";
          setError(
            message.includes("access token") || message.includes("unauthorized")
              ? "Token Mapbox invalide ou non autorisé pour ce domaine."
              : "Impossible de charger la carte Mapbox.",
          );
        });
        resizeObserver = new ResizeObserver(() => map?.resize());
        resizeObserver.observe(node.current);
        mapRef.current = map;
        markerRef.current = marker;
      })
      .catch(() => setError("Impossible de charger la carte Mapbox."));

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker || !Number.isFinite(value.longitude) || !Number.isFinite(value.latitude)) {
      return;
    }
    const longitude = value.longitude!;
    const latitude = value.latitude!;
    const radiusKm = value.radiusKm ?? 5;
    marker.setLngLat([longitude, latitude]);
    const source = map.getSource("preferred-radius") as GeoJSONSource | undefined;
    source?.setData(radiusFeature(longitude, latitude, radiusKm));
    const latitudeDelta = radiusKm / 111;
    const longitudeDelta = radiusKm / Math.max(20, 111 * Math.cos((latitude * Math.PI) / 180));
    map.fitBounds(
      [
        [longitude - longitudeDelta, latitude - latitudeDelta],
        [longitude + longitudeDelta, latitude + latitudeDelta],
      ],
      { padding: 56, duration: 350, maxZoom: 14 },
    );
  }, [value.latitude, value.longitude, value.radiusKm]);

  return (
    <div className="relative h-[min(52vh,460px)] min-h-80 w-full min-w-0 overflow-hidden rounded-md border bg-muted">
      <div ref={node} className="absolute inset-0 h-full w-full cursor-crosshair" />
      {error ? (
        <div className="absolute inset-0 grid place-items-center bg-muted px-6 text-center text-sm text-muted-foreground">
          {error}
        </div>
      ) : null}
    </div>
  );
}

export function PreferredLocationPicker({ value, onChange }: PreferredLocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PreferredLocationValue>({ ...value, radiusKm: value.radiusKm ?? 5 });
  const [resolving, setResolving] = useState(false);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setDraft({ ...value, radiusKm: value.radiusKm ?? 5 });
    setOpen(nextOpen);
  };

  const selectPoint = (longitude: number, latitude: number) => {
    setDraft((current) => ({ ...current, longitude, latitude }));
    if (MAPBOX_TOKEN.startsWith("pk.test-")) return;
    setResolving(true);
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${encodeURIComponent(MAPBOX_TOKEN)}&language=fr&types=address,neighborhood,district,locality,place,region`;
    void fetch(url)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error())))
      .then((data) => {
        const label = featureLabel(data.features?.[0]);
        if (label) setDraft((current) => ({ ...current, label }));
      })
      .catch(() => toast.error("Le point est conservé, mais son nom n'a pas pu être retrouvé."))
      .finally(() => setResolving(false));
  };

  const searchLocation = () => {
    if (draft.label.trim().length < 2 || MAPBOX_TOKEN.startsWith("pk.test-")) return;
    setResolving(true);
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(draft.label.trim())}.json?access_token=${encodeURIComponent(MAPBOX_TOKEN)}&country=cd&proximity=${KINSHASA[0]},${KINSHASA[1]}&limit=1&language=fr`;
    void fetch(url)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error())))
      .then((data) => {
        const feature = data.features?.[0];
        const [longitude, latitude] = feature?.center ?? [];
        if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
          toast.error("Localisation introuvable.");
          return;
        }
        setDraft((current) => ({
          ...current,
          label: featureLabel(feature) || current.label,
          longitude,
          latitude,
        }));
      })
      .catch(() => toast.error("Impossible de rechercher cette localisation."))
      .finally(() => setResolving(false));
  };

  const hasPoint = Number.isFinite(draft.latitude) && Number.isFinite(draft.longitude);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        title="Définir la zone sur la carte"
        aria-label="Définir la zone sur la carte"
        onClick={() => handleOpenChange(true)}
      >
        <MapPinned className="size-4" />
      </Button>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[94vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Zone de recherche préférée</DialogTitle>
            <DialogDescription>Définissez le centre et le rayon géographique recherchés.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="flex gap-2">
              <Input
                value={draft.label}
                placeholder="Gombe, Kinshasa"
                onChange={(event) => setDraft((current) => ({ ...current, label: event.target.value }))}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    searchLocation();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                title="Rechercher"
                aria-label="Rechercher la localisation"
                disabled={resolving || draft.label.trim().length < 2}
                onClick={searchLocation}
              >
                {resolving ? <LoaderCircle className="size-4 animate-spin" /> : <Search className="size-4" />}
              </Button>
            </div>
            <PreferredLocationMap value={draft} onSelectPoint={selectPoint} />
            <div className="grid gap-3 sm:grid-cols-[1fr_110px] sm:items-end">
              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                  <Label>Rayon de recherche</Label>
                  <span className="num text-sm font-semibold text-primary">{draft.radiusKm ?? 5} km</span>
                </div>
                <Slider
                  min={1}
                  max={100}
                  step={1}
                  value={[draft.radiusKm ?? 5]}
                  onValueChange={([radiusKm]) =>
                    setDraft((current) => ({ ...current, radiusKm: radiusKm ?? 5 }))
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="preferred-radius-km">Kilomètres</Label>
                <Input
                  id="preferred-radius-km"
                  type="number"
                  min={1}
                  max={100}
                  value={draft.radiusKm ?? 5}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      radiusKm: Math.min(100, Math.max(1, Number(event.target.value) || 1)),
                    }))
                  }
                />
              </div>
            </div>
            {hasPoint ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                <span>{draft.label || "Point sélectionné"}</span>
                <span className="num">{draft.latitude!.toFixed(5)}, {draft.longitude!.toFixed(5)}</span>
              </div>
            ) : null}
          </div>
          <DialogFooter className="gap-2 sm:space-x-0">
            {Number.isFinite(value.latitude) && Number.isFinite(value.longitude) ? (
              <Button
                type="button"
                variant="ghost"
                className="sm:mr-auto"
                onClick={() => {
                  onChange({ label: value.label });
                  setOpen(false);
                }}
              >
                Effacer le rayon
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button
              type="button"
              disabled={!hasPoint}
              onClick={() => {
                onChange(draft);
                setOpen(false);
              }}
            >
              Enregistrer la zone
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
