import "mapbox-gl/dist/mapbox-gl.css";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "pk.test-agence-rose-mapbox-token";
export const AGENCE_ROSE_COORDINATES = { lng: 15.286197, lat: -4.317009 };
export const AGENCE_ROSE_MAPS_URL =
  "https://www.google.com/maps/place/4%C2%B019'01.2%22S+15%C2%B017'10.3%22E/@-4.317009,15.286197,17z";

export function ContactMap() {
  const node = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    let map: { remove: () => void } | undefined;
    let cancelled = false;

    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (cancelled || !node.current) return;
        mapboxgl.accessToken = MAPBOX_TOKEN;
        const instance = new mapboxgl.Map({
          container: node.current,
          style: "mapbox://styles/mapbox/streets-v12",
          center: [AGENCE_ROSE_COORDINATES.lng, AGENCE_ROSE_COORDINATES.lat],
          zoom: 16,
          cooperativeGestures: true,
        });
        instance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
        new mapboxgl.Marker({ color: "#e30613" })
          .setLngLat([AGENCE_ROSE_COORDINATES.lng, AGENCE_ROSE_COORDINATES.lat])
          .setPopup(
            new mapboxgl.Popup({ offset: 28 }).setHTML(
              '<strong style="font-family: sans-serif">AgenceRose</strong><br><span style="font-family: sans-serif">Lys Center 28, Gombe</span>',
            ),
          )
          .addTo(instance);
        map = instance;
      })
      .catch(() => setMapError(true));

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div className="relative min-h-[360px] overflow-hidden rounded-2xl border border-border bg-muted sm:min-h-[460px]">
      <div ref={node} className="absolute inset-0" aria-label="Carte de l'agence AgenceRose à Gombe" />
      {mapError ? (
        <div className="absolute inset-0 grid place-items-center bg-muted p-6 text-center">
          <div>
            <MapPin className="mx-auto size-8 text-primary" />
            <p className="mt-3 text-sm font-semibold">La carte n'est pas disponible</p>
            <p className="mt-1 text-xs text-muted-foreground">Utilisez Google Maps pour voir l'itinéraire.</p>
          </div>
        </div>
      ) : null}
      <Button asChild size="sm" variant="ink" className="absolute bottom-4 left-4 shadow-lg">
        <a href={AGENCE_ROSE_MAPS_URL} target="_blank" rel="noreferrer">
          <ExternalLink /> Ouvrir dans Google Maps
        </a>
      </Button>
    </div>
  );
}
