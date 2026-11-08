import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  PropertyPriceFields,
  type PropertyPriceValues,
} from "@/components/listing/PropertyPriceFields";
import { getListingPricePayload } from "@/data/listing";
import { updateCrmProperty, type Property, type PropertyDraftPayload } from "@/lib/api";

export function EditPropertyDialog({
  property,
  onClose,
  onSaved,
}: {
  property: Property;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toLocalDate = (value?: string | null) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  };
  const [pricing, setPricing] = useState<PropertyPriceValues>(() => ({
    price: property.price == null ? undefined : Number(property.price),
    priceType: property.priceType ?? "FIXED",
    priceMin: property.priceMin == null ? undefined : Number(property.priceMin),
    priceMax: property.priceMax == null ? undefined : Number(property.priceMax),
    hidePrice: Boolean(property.hidePrice),
  }));
  const positive = (value: number | undefined) =>
    value != null && Number.isFinite(value) && value > 0;
  const validPrice =
    pricing.priceType === "RANGE"
      ? positive(pricing.priceMin) &&
        positive(pricing.priceMax) &&
        pricing.priceMax! >= pricing.priceMin!
      : positive(pricing.price);
  const [form, setForm] = useState(() => ({
    title: property.title,
    description: property.description === "Description indisponible" ? "" : property.description,
    type: property.propertyTypeValue ?? "OTHER",
    transactionType:
      property.transactionTypeValue ??
      (property.transaction === "location" ? "RENTAL_LONG" : "SALE"),
    currency: property.currency,
    pricePeriod: property.pricePeriod ?? "",
    negotiable: Boolean(property.negotiable),
    virtualTour: Boolean(property.virtualTour),
    availableImmediately: Boolean(property.availableImmediately),
    energyClass: property.energy ?? "",
    gesClass: property.gesClass ?? "",
    surfaceArea: property.surface ? String(property.surface) : "",
    landArea: property.landArea ? String(property.landArea) : "",
    bedrooms: property.bedrooms ? String(property.bedrooms) : "",
    bathrooms: property.bathrooms ? String(property.bathrooms) : "",
    yearBuilt: property.yearBuilt ? String(property.yearBuilt) : "",
    condition: property.condition ?? "",
    amenities: property.amenities.join(", "),
    province: property.province ?? "",
    city: property.city === "Ville inconnue" ? "" : property.city,
    commune: property.commune ?? property.district,
    neighborhood: property.neighborhood ?? "",
    avenue: property.avenue ?? "",
    landmark: property.landmark ?? "",
    latitude: property.lat ? String(property.lat) : "",
    longitude: property.lng ? String(property.lng) : "",
    exactLocationConsent: property.exactLocationConsent !== false,
    agencyId: property.agencyId === "unknown" ? "" : property.agencyId,
    agentId: property.agentId ?? "",
    lotId: property.lotId ?? "",
    qualityScore: property.qualityScore == null ? "" : String(property.qualityScore),
    duplicateOfId: property.duplicateOfId ?? "",
    publishedAt: toLocalDate(property.publishedAt),
    withdrawnAt: toLocalDate(property.withdrawnAt),
    withdrawalReason: property.withdrawalReason ?? "",
  }));
  const set = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));
  const text = (value: string) => value.trim() || undefined;
  const number = (value: string) => (value.trim() ? Number(value) : undefined);
  const mutation = useMutation({
    mutationFn: () =>
      updateCrmProperty(property.id, {
        title: form.title.trim(),
        description: text(form.description),
        type: form.type as PropertyDraftPayload["type"],
        transactionType: form.transactionType as PropertyDraftPayload["transactionType"],
        ...getListingPricePayload(pricing),
        currency: form.currency,
        pricePeriod: text(form.pricePeriod),
        negotiable: form.negotiable,
        virtualTour: form.virtualTour,
        availableImmediately: form.availableImmediately,
        hidePrice: pricing.hidePrice,
        energyClass: form.energyClass
          ? (form.energyClass as PropertyDraftPayload["energyClass"])
          : null,
        gesClass: form.gesClass ? (form.gesClass as PropertyDraftPayload["gesClass"]) : null,
        surfaceArea: number(form.surfaceArea),
        landArea: number(form.landArea),
        bedrooms: number(form.bedrooms),
        bathrooms: number(form.bathrooms),
        yearBuilt: number(form.yearBuilt),
        condition: text(form.condition),
        amenities: form.amenities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        province: text(form.province),
        city: text(form.city),
        commune: text(form.commune),
        neighborhood: text(form.neighborhood),
        avenue: text(form.avenue),
        landmark: text(form.landmark),
        latitude: number(form.latitude),
        longitude: number(form.longitude),
        exactLocationConsent: form.exactLocationConsent,
        agencyId: text(form.agencyId),
        agentId: text(form.agentId),
        lotId: text(form.lotId),
        qualityScore: number(form.qualityScore),
        duplicateOfId: text(form.duplicateOfId),
        publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
        withdrawnAt: form.withdrawnAt ? new Date(form.withdrawnAt).toISOString() : undefined,
        withdrawalReason: text(form.withdrawalReason),
      }),
    onSuccess: () => {
      toast.success("Bien modifié");
      onSaved();
    },
    onError: (error: Error) => toast.error(error.message || "Modification impossible"),
  });
  const locations = [
    ["province", "Province"],
    ["city", "Ville"],
    ["commune", "Commune"],
    ["neighborhood", "Quartier"],
    ["avenue", "Avenue"],
    ["landmark", "Point de repère"],
  ] as const;
  const assignments = [
    ["agencyId", "ID agence"],
    ["agentId", "ID agent"],
    ["lotId", "ID lot"],
    ["duplicateOfId", "Doublon de l'ID"],
  ] as const;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le bien</DialogTitle>
          <DialogDescription>
            Référence {property.reference}. Tous les champs modifiables sont disponibles.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-5">
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">
              Bien et transaction
            </h3>
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-sm font-medium">Titre</span>
              <Input value={form.title} onChange={(event) => set("title", event.target.value)} />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Type</span>
              <select
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={form.type}
                onChange={(event) => set("type", event.target.value)}
              >
                {[
                  ["APARTMENT", "Appartement"],
                  ["HOUSE", "Maison"],
                  ["VILLA", "Villa"],
                  ["LAND", "Terrain"],
                  ["OFFICE", "Bureau"],
                  ["COMMERCIAL", "Local commercial"],
                  ["LOT", "Lot"],
                  ["OTHER", "Autre"],
                ].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Transaction</span>
              <select
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={form.transactionType}
                onChange={(event) => set("transactionType", event.target.value)}
              >
                {[
                  ["SALE", "Vente"],
                  ["RENTAL_LONG", "Location longue durée"],
                  ["RENTAL_SHORT", "Location courte durée"],
                  ["NEW_DEVELOPMENT", "Programme neuf"],
                  ["COMMERCIAL", "Commercial"],
                  ["INVESTMENT", "Investissement"],
                ].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">Prix et visibilité</h3>
            <div className="sm:col-span-2">
              <PropertyPriceFields
                {...pricing}
                transaction={
                  form.transactionType === "RENTAL_LONG" || form.transactionType === "RENTAL_SHORT"
                    ? "location"
                    : "vente"
                }
                currency={form.currency}
                onChange={(next) => setPricing((current) => ({ ...current, ...next }))}
              />
            </div>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Devise</span>
              <select
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={form.currency}
                onChange={(event) => set("currency", event.target.value)}
              >
                <option value="USD">USD</option>
                <option value="CDF">CDF</option>
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Période de prix</span>
              <Input
                value={form.pricePeriod}
                onChange={(event) => set("pricePeriod", event.target.value)}
              />
            </label>
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">Caractéristiques</h3>
            {(
              [
                ["surfaceArea", "Surface (m²)"],
                ["landArea", "Terrain (m²)"],
                ["bedrooms", "Chambres"],
                ["bathrooms", "Salles de bain"],
                ["yearBuilt", "Année de construction"],
                ["condition", "État"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="grid gap-1.5">
                <span className="text-sm font-medium">{label}</span>
                <Input
                  type={key === "condition" ? "text" : "number"}
                  min="0"
                  value={form[key]}
                  onChange={(event) => set(key, event.target.value)}
                />
              </label>
            ))}
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-sm font-medium">Équipements (séparés par des virgules)</span>
              <Input
                value={form.amenities}
                onChange={(event) => set("amenities", event.target.value)}
              />
            </label>
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">Options et énergie</h3>
            {(
              [
                ["negotiable", "Prix négociable"],
                ["virtualTour", "Visite virtuelle"],
                ["availableImmediately", "Disponible immédiatement"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(event) => set(key, event.target.checked)}
                />
                {label}
              </label>
            ))}
            {(
              [
                ["energyClass", "Classe énergie"],
                ["gesClass", "Classe GES"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="grid gap-1.5">
                <span className="text-sm font-medium">{label}</span>
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  value={form[key]}
                  onChange={(event) => set(key, event.target.value)}
                >
                  <option value="">Non renseignée</option>
                  {["A", "B", "C", "D", "E", "F", "G"].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            ))}
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">Localisation</h3>
            {locations.map(([key, label]) => (
              <label key={key} className="grid gap-1.5">
                <span className="text-sm font-medium">{label}</span>
                <Input value={form[key]} onChange={(event) => set(key, event.target.value)} />
              </label>
            ))}
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Latitude</span>
              <Input
                type="number"
                step="any"
                value={form.latitude}
                onChange={(event) => set("latitude", event.target.value)}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Longitude</span>
              <Input
                type="number"
                step="any"
                value={form.longitude}
                onChange={(event) => set("longitude", event.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={form.exactLocationConsent}
                onChange={(event) => set("exactLocationConsent", event.target.checked)}
              />
              Afficher la localisation exacte
            </label>
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">
              Description et gestion
            </h3>
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-sm font-medium">Description</span>
              <Textarea
                rows={7}
                value={form.description}
                onChange={(event) => set("description", event.target.value)}
              />
            </label>
            {assignments.map(([key, label]) => (
              <label key={key} className="grid gap-1.5">
                <span className="text-sm font-medium">{label}</span>
                <Input value={form[key]} onChange={(event) => set(key, event.target.value)} />
              </label>
            ))}
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Score qualité (0-100)</span>
              <Input
                type="number"
                min="0"
                max="100"
                value={form.qualityScore}
                onChange={(event) => set("qualityScore", event.target.value)}
              />
            </label>
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-sm font-medium">Motif de retrait</span>
              <Input
                value={form.withdrawalReason}
                onChange={(event) => set("withdrawalReason", event.target.value)}
              />
            </label>
          </section>
          <section className="grid gap-4 sm:grid-cols-2">
            <h3 className="sm:col-span-2 text-sm font-semibold text-primary">
              Dates de publication
            </h3>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Publié le</span>
              <Input
                type="datetime-local"
                value={form.publishedAt}
                onChange={(event) => set("publishedAt", event.target.value)}
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-sm font-medium">Retiré le</span>
              <Input
                type="datetime-local"
                value={form.withdrawnAt}
                onChange={(event) => set("withdrawnAt", event.target.value)}
              />
            </label>
          </section>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button
            disabled={mutation.isPending || !form.title.trim() || !validPrice}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending && <LoaderCircle className="size-4 animate-spin" />} Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
