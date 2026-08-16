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
  const [mapErrorMessage, setMapErrorMessage] = useState("La carte n'est pas disponible");
  const staticMapUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+e30613(${AGENCE_ROSE_COORDINATES.lng},${AGENCE_ROSE_COORDINATES.lat})/${AGENCE_ROSE_COORDINATES.lng},${AGENCE_ROSE_COORDINATES.lat},16/1200x800@2x?access_token=${encodeURIComponent(MAPBOX_TOKEN)}`;

  useEffect(() => {
    let map: { remove: () => void } | undefined;
    let cancelled = false;

    void import("mapbox-gl")
      .then(({ default: mapboxgl }) => {
        if (cancelled || !node.current) return;
        if (!MAPBOX_TOKEN || MAPBOX_TOKEN.startsWith("pk.test-")) {
          setMapErrorMessage("Token Mapbox manquant ou invalide");
          setMapError(true);
          return;
        }
        if (!mapboxgl.supported()) {
          setMapErrorMessage("WebGL est désactivé dans ce navigateur");
          setMapError(true);
          return;
        }
        mapboxgl.accessToken = MAPBOX_TOKEN;
        const instance = new mapboxgl.Map({
          container: node.current,
          style: "mapbox://styles/mapbox/streets-v12",
          center: [AGENCE_ROSE_COORDINATES.lng, AGENCE_ROSE_COORDINATES.lat],
          zoom: 16,
          cooperativeGestures: true,
        });
        const resizeMap = () => instance.resize();
        instance.once("load", () => {
          setMapError(false);
          resizeMap();
          requestAnimationFrame(resizeMap);
          console.info("[Mapbox] carte chargée");
        });
        instance.on("error", (event) => {
          const message = event.error?.message || "Erreur de chargement Mapbox";
          console.error("[Mapbox]", event.error || event);
          if (/401|403|unauthorized|forbidden|access token/i.test(message)) {
            setMapErrorMessage(message);
            setMapError(true);
          }
        });
        const resizeObserver = new ResizeObserver(resizeMap);
        resizeObserver.observe(node.current);
        instance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
        new mapboxgl.Marker({ color: "#e30613" })
          .setLngLat([AGENCE_ROSE_COORDINATES.lng, AGENCE_ROSE_COORDINATES.lat])
          .setPopup(
            new mapboxgl.Popup({ offset: 28 }).setHTML(
              '<strong style="font-family: sans-serif">AgenceRose</strong><br><span style="font-family: sans-serif">Lys Center 28, Gombe</span>',
            ),
          )
          .addTo(instance);
        map = { remove: () => { resizeObserver.disconnect(); instance.remove(); } };
      })
      .catch((error) => {
        console.error("[Mapbox] initialisation impossible", error);
        setMapErrorMessage(error instanceof Error ? error.message : "Erreur d'initialisation Mapbox");
        setMapError(true);
      });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div className="relative h-[360px] overflow-hidden rounded-2xl border border-border bg-muted sm:h-[460px]">
      <img
        src={staticMapUrl}
        alt="Localisation de l'agence AgenceRose à Gombe"
        className="absolute inset-0 size-full object-cover"
      />
      <div ref={node} className="absolute inset-0 size-full" aria-label="Carte de l'agence AgenceRose à Gombe" />
      {mapError ? (
        <div className="absolute inset-0 grid place-items-center bg-muted p-6 text-center">
          <div>
            <MapPin className="mx-auto size-8 text-primary" />
            <p className="mt-3 text-sm font-semibold">{mapErrorMessage}</p>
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
