import { useEffect, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { SectionCard } from "@/components/listing/SectionCard";
import { MapboxLocationPreview, mapboxFeatureLocation } from "@/components/map/property-map";
import type { ListingDraft } from "@/data/listing";
import { useI18n } from "@/i18n";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "pk.test-agence-rose-mapbox-token";
const KINSHASA: [number, number] = [15.3092, -4.325];

type AddressFields = Pick<
  ListingDraft,
  "province" | "city" | "commune" | "neighborhood" | "avenue" | "latitude" | "longitude"
>;

interface StepAdresseProps extends AddressFields {
  onChange: (next: Partial<AddressFields>) => void;
}

export function StepAdresse({
  province,
  city,
  commune,
  neighborhood,
  avenue,
  latitude,
  longitude,
  onChange,
}: StepAdresseProps) {
  const { t } = useI18n();
  return (
    <div>
      <SectionCard
        title="Localisation"
        hint="L'adresse complete n'est jamais affichee publiquement."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">{t("Pays")}</label>
            <select
              value="CD"
              disabled
              className="h-12 w-full rounded-xl border border-border bg-card px-3 text-sm shadow-sm disabled:opacity-70"
            >
              <option value="CD">{t("République démocratique du Congo")}</option>
            </select>
          </div>
          <AddressCombobox
            label={t("Province / État")}
            value={province}
            types="region"
            context="République démocratique du Congo"
            onChange={(value) => onChange({ province: value })}
            onSelect={(feature) =>
              onChange({
                ...mapboxFeatureLocation(feature),
                province: feature.text,
                city: "",
                commune: "",
                neighborhood: "",
                avenue: "",
              })
            }
          />
          <AddressCombobox
            label={t("Ville")}
            value={city}
            types="region,place,locality"
            context={[province, "RDC"].filter(Boolean).join(", ")}
            onChange={(value) => onChange({ city: value })}
            onSelect={(feature) =>
              onChange({
                ...mapboxFeatureLocation(feature),
                city: feature.text,
                commune: "",
                neighborhood: "",
                avenue: "",
              })
            }
          />
          <AddressCombobox
            label={t("Commune")}
            value={commune}
            types="district,locality,place"
            context={[city, province, "RDC"].filter(Boolean).join(", ")}
            onChange={(value) => onChange({ commune: value })}
            onSelect={(feature) =>
              onChange({
                ...mapboxFeatureLocation(feature),
                commune: feature.text,
                city: city || mapboxFeatureLocation(feature).city,
                neighborhood: "",
                avenue: "",
              })
            }
          />
          <AddressCombobox
            label={t("Quartier")}
            value={neighborhood}
            types="neighborhood,locality,poi"
            context={[commune, city, province, "RDC"].filter(Boolean).join(", ")}
            onChange={(value) => onChange({ neighborhood: value })}
            onSelect={(feature) =>
              onChange({
                ...mapboxFeatureLocation(feature),
                neighborhood: feature.text,
                city: city || mapboxFeatureLocation(feature).city,
                avenue: "",
              })
            }
          />
          <AddressCombobox
            label={t("Avenue")}
            value={avenue}
            types="address,poi"
            context={[neighborhood, commune, city, province, "RDC"].filter(Boolean).join(", ")}
            className="sm:col-span-2"
            onChange={(value) => onChange({ avenue: value })}
            onSelect={(feature) =>
              onChange({
                ...mapboxFeatureLocation(feature),
                avenue: [feature.address, feature.text].filter(Boolean).join(" "),
              })
            }
          />
        </div>
      </SectionCard>

      <SectionCard title="Position approximative">
        <MapboxLocationPreview
          value={{
            province,
            city,
            commune,
            neighborhood,
            avenue,
            latitude,
            longitude,
          }}
          onChange={onChange}
        />
        <p className="mt-3 text-xs text-muted-foreground">
          {t(
            "Cliquez sur la carte pour remplir l'adresse, ou saisissez l'adresse pour recentrer la carte.",
          )}
        </p>
      </SectionCard>
    </div>
  );
}

function AddressCombobox({
  label,
  value,
  types,
  context,
  className,
  onChange,
  onSelect,
}: {
  label: string;
  value: string;
  types?: string;
  context?: string;
  className?: string;
  onChange?: (value: string) => void;
  onSelect?: (feature: any) => void;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => setQuery(value), [value]);
  useEffect(() => {
    if (query.trim().length < 2 || MAPBOX_TOKEN.startsWith("pk.test-")) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const queryParams = new URLSearchParams({
        access_token: MAPBOX_TOKEN,
        country: "cd",
        proximity: `${KINSHASA[0]},${KINSHASA[1]}`,
        limit: "5",
        language: "fr",
        ...(types ? { types } : {}),
      });
      const searchText = [query.trim(), context].filter(Boolean).join(", ");
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchText)}.json?${queryParams}`;
      void fetch(url, { signal: controller.signal })
        .then((response) =>
          response.ok ? response.json() : Promise.reject(new Error("Search failed")),
        )
        .then((data) => setSuggestions(data.features ?? []))
        .catch((error) => {
          if (error.name !== "AbortError") setSuggestions([]);
        });
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [context, query, types]);

  return (
    <div className={`relative space-y-2 ${className ?? ""}`}>
      <label className="text-sm font-medium text-foreground/80">{t(label)}</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            onChange?.(event.target.value);
            setOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          autoComplete="off"
          className="flex h-12 w-full rounded-xl border border-border bg-card px-10 py-1 text-base shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-primary md:text-sm"
        />
      </div>
      {open && suggestions.length > 0 ? (
        <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
          {suggestions.map((feature) => (
            <button
              key={feature.id}
              type="button"
              onMouseDown={() => {
                onSelect?.(feature);
                setQuery(feature.text ?? "");
                setSuggestions([]);
                setOpen(false);
              }}
              className="flex w-full items-start gap-3 px-3 py-3 text-left text-sm hover:bg-muted"
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{feature.text}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {feature.place_name}
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
