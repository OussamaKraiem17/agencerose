import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Search, SlidersHorizontal, MapPin, Home, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { formatCompact } from "@/lib/format";
import type { SearchPropertiesParams } from "@/lib/api";
import { useI18n } from "@/i18n";

const TABS = ["Acheter", "Louer", "Neuf", "Terrain"] as const;
const TYPES = [
  "Tous les biens",
  "Appartement",
  "Maison",
  "Villa",
  "Studio",
  "Terrain",
  "Local commercial",
  "Bureau",
  "Autre",
] as const;
const EXTRAS = ["Parking", "Piscine", "Jardin", "Ascenseur", "Meublé"] as const;
const MAX_PRICE = 1_000_000;
const MAX_SURFACE = 1_000;

const SEARCH_LABEL_KEYS: Record<string, string> = {
  Acheter: "search.buy",
  Louer: "search.rent",
  Neuf: "search.new",
  Terrain: "search.land",
  "Tous les biens": "search.all",
  "Ville, quartier ou code postal": "search.location",
  "Type de bien": "search.type",
  Filtres: "search.filters",
  "Filtres avancés": "search.advanced",
  Budget: "search.budget",
  Surface: "search.surface",
  Chambres: "search.bedrooms",
  "Salles de bain": "search.bathrooms",
  Équipements: "search.amenities",
  Réinitialiser: "search.reset",
  "Voir les résultats": "search.results",
  Rechercher: "search.submit",
  "Recherches fréquentes :": "search.frequent",
  Appartement: "search.apartment",
  Maison: "search.house",
  Villa: "search.villa",
  Studio: "search.studio",
  "Local commercial": "search.commercial",
  Bureau: "search.office",
  Autre: "search.other",
  Parking: "search.parking",
  Piscine: "search.pool",
  Jardin: "search.garden",
  Ascenseur: "search.elevator",
  Meublé: "search.furnished",
};

const transactionTypeMap: Record<(typeof TABS)[number], SearchPropertiesParams["transactionType"]> =
  {
    Acheter: "SALE",
    Louer: "RENTAL_LONG",
    Neuf: "NEW_DEVELOPMENT",
    Terrain: "SALE",
  };

const typeMap: Record<(typeof TYPES)[number], SearchPropertiesParams["type"] | undefined> = {
  "Tous les biens": undefined,
  Appartement: "APARTMENT",
  Maison: "HOUSE",
  Villa: "VILLA",
  Studio: "APARTMENT",
  Terrain: "LAND",
  "Local commercial": "COMMERCIAL",
  Bureau: "OFFICE",
  Autre: "OTHER",
};

export function SearchBar({
  onSearch,
  initialParams,
  variant = "hero",
}: {
  onSearch?: (params: SearchPropertiesParams) => void;
  initialParams?: SearchPropertiesParams;
  variant?: "hero" | "inline";
}) {
  const { t } = useI18n();
  const label = (value: string) => t(SEARCH_LABEL_KEYS[value] ?? value);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Acheter");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("Tous les biens");
  const [price, setPrice] = useState<number[]>([0, MAX_PRICE]);
  const [surface, setSurface] = useState<number[]>([0, MAX_SURFACE]);
  const [rooms, setRooms] = useState("Tous");
  const [bathrooms, setBathrooms] = useState("Tous");
  const [extras, setExtras] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!initialParams) return;

    const selectedTypes = initialParams.types ?? (initialParams.type ? [initialParams.type] : []);
    const selectedTransactions =
      initialParams.transactionTypes ??
      (initialParams.transactionType ? [initialParams.transactionType] : []);
    const nextTab = selectedTypes.includes("LAND")
      ? "Terrain"
      : selectedTransactions.includes("RENTAL_LONG") ||
          selectedTransactions.includes("RENTAL_SHORT")
        ? "Louer"
        : selectedTransactions.includes("NEW_DEVELOPMENT")
          ? "Neuf"
          : "Acheter";
    const nextType =
      selectedTypes.length === 1
        ? (TYPES.find((candidate) => typeMap[candidate] === selectedTypes[0]) ?? "Tous les biens")
        : "Tous les biens";

    setTab(nextTab);
    setLocation(initialParams.query ?? "");
    setType(nextType);
    setPrice([initialParams.minPrice ?? 0, initialParams.maxPrice ?? MAX_PRICE]);
    setSurface([initialParams.minSurfaceArea ?? 0, initialParams.maxSurfaceArea ?? MAX_SURFACE]);
    setRooms(initialParams.bedrooms ? `${initialParams.bedrooms}+` : "Tous");
    setBathrooms(initialParams.bathrooms ? `${initialParams.bathrooms}+` : "Tous");
    setExtras(initialParams.amenities ?? []);
  }, [initialParams]);

  const toggle = (list: string[], setList: (v: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const runSearch = () => {
    const params: SearchPropertiesParams = {
      page: 1,
      limit: 100,
      query: location.trim() || undefined,
      type: tab === "Terrain" ? "LAND" : typeMap[type],
      transactionType: transactionTypeMap[tab],
      minPrice: price[0] > 0 ? price[0] : undefined,
      maxPrice: price[1] < MAX_PRICE ? price[1] : undefined,
      minSurfaceArea: surface[0] > 0 ? surface[0] : undefined,
      maxSurfaceArea: surface[1] < MAX_SURFACE ? surface[1] : undefined,
      bedrooms: rooms === "Tous" ? undefined : Number(rooms.replace("+", "")),
      bathrooms: bathrooms === "Tous" ? undefined : Number(bathrooms.replace("+", "")),
      amenities: extras.length ? extras : undefined,
    };

    onSearch?.(params);
    toast.success(
      `${label(tab)} · ${label(type)}${location ? ` ${t("search.in")} ${location}` : ""} — ${t("search.sent")}`,
    );
    document.getElementById("annonces")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full", variant === "hero" ? "max-w-4xl" : "")}
    >
      {/* Tabs */}
      <div
        className="flex w-fit items-center gap-1 rounded-full bg-surface/15 p-1 backdrop-blur-md"
        role="tablist"
      >
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "relative rounded-full px-5 py-2 text-sm font-semibold transition-colors",
              tab === t
                ? "text-primary-foreground"
                : "text-ink-foreground/80 hover:text-ink-foreground",
            )}
          >
            {tab === t ? (
              <motion.span
                layoutId={`search-tab-${variant}`}
                className="absolute inset-0 rounded-full bg-primary shadow-[var(--shadow-glow)]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            ) : null}
            <span className="relative">{label(t)}</span>
          </button>
        ))}
      </div>

      {/* Bar */}
      <div className="mt-3 rounded-3xl bg-surface p-2.5 shadow-[var(--shadow-lift)]">
        <div className="grid gap-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto_auto]">
          <div className="relative min-w-0">
            <MapPin className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-primary" />
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") runSearch();
              }}
              placeholder={label("Ville, quartier ou code postal")}
              aria-label={label("Ville, quartier ou code postal")}
              className="h-13 rounded-2xl border-transparent bg-muted pl-11 text-sm font-medium focus-visible:bg-surface"
            />
          </div>

          <Select
            value={tab === "Terrain" ? "Terrain" : type}
            onValueChange={setType}
            disabled={tab === "Terrain"}
          >
            <SelectTrigger
              aria-label={label("Type de bien")}
              className="h-13 rounded-2xl border-transparent bg-muted px-4 text-sm font-medium"
            >
              <Home className="mr-1 size-4 text-primary" />
              <SelectValue placeholder={label("Type de bien")} />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {label(t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="lg" className="h-13 rounded-2xl">
                <SlidersHorizontal />
                <span className="hidden sm:inline">{label("Filtres")}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-md">
              <SheetHeader className="sticky top-0 z-10 border-b border-border bg-surface px-6 py-5">
                <SheetTitle className="text-lg font-extrabold">
                  {label("Filtres avancés")}
                </SheetTitle>
              </SheetHeader>
              <div className="space-y-8 px-6 py-6">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <Label className="text-sm font-bold">{label("Budget")}</Label>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {formatCompact(price[0] ?? 0)} $ – {formatCompact(price[1] ?? 0)} $
                    </span>
                  </div>
                  <Slider
                    value={price}
                    onValueChange={setPrice}
                    min={0}
                    max={MAX_PRICE}
                    step={5000}
                  />
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <Label className="text-sm font-bold">{label("Surface")}</Label>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {surface[0]} m² – {surface[1]} m²
                    </span>
                  </div>
                  <Slider
                    value={surface}
                    onValueChange={setSurface}
                    min={0}
                    max={MAX_SURFACE}
                    step={10}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2 block text-sm font-bold">{label("Chambres")}</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {["Tous", "1+", "2+", "3+", "4+", "5+"].map((r) => (
                        <button
                          key={r}
                          onClick={() => setRooms(r)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                            rooms === r
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary hover:text-primary",
                          )}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="mb-2 block text-sm font-bold">
                      {label("Salles de bain")}
                    </Label>
                    <div className="flex flex-wrap gap-1.5">
                      {["Tous", "1+", "2+", "3+"].map((r) => (
                        <button
                          key={r}
                          onClick={() => setBathrooms(r)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                            bathrooms === r
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary hover:text-primary",
                          )}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="mb-3 block text-sm font-bold">{label("Équipements")}</Label>
                  <div className="space-y-3">
                    {EXTRAS.map((x) => (
                      <div key={x} className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{label(x)}</span>
                        <Switch
                          checked={extras.includes(x)}
                          onCheckedChange={() => toggle(extras, setExtras, x)}
                          aria-label={x}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="sticky bottom-0 flex items-center gap-2 border-t border-border bg-surface px-6 py-4">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => {
                    setPrice([0, MAX_PRICE]);
                    setSurface([0, MAX_SURFACE]);
                    setRooms("Tous");
                    setBathrooms("Tous");
                    setExtras([]);
                  }}
                >
                  <X /> {label("Réinitialiser")}
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setDrawerOpen(false);
                    runSearch();
                  }}
                >
                  {label("Voir les résultats")}
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <Button size="lg" className="h-13 rounded-2xl px-8" onClick={runSearch}>
            <Search />
            {label("Rechercher")}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-1 pt-3 text-[11px] font-semibold text-muted-foreground">
          <span>{label("Recherches fréquentes :")}</span>
          {["Gombe", "Ngaliema", "Lubumbashi Golf", "Goma Himbi"].map((q) => (
            <button
              key={q}
              onClick={() => setLocation(q)}
              className="rounded-full px-2 py-0.5 transition-colors hover:bg-primary-soft hover:text-primary"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
