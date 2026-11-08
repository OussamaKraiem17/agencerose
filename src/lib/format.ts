const priceNumber = new Intl.NumberFormat("en-US");

export interface PropertyPricing {
  price?: number | string | null | undefined;
  priceType?: "FIXED" | "RANGE" | undefined;
  priceMin?: number | string | null | undefined;
  priceMax?: number | string | null | undefined;
  hidePrice?: boolean | null | undefined;
  currency?: string | undefined;
  transaction?: string | undefined;
  transactionType?: string | undefined;
}

export function formatPropertyPrice(
  property: PropertyPricing,
  language: "fr" | "en" = "fr",
  showHiddenPrice = false,
) {
  const onRequest = language === "en" ? "Price on request" : "Prix sur demande";
  if (property.hidePrice && !showHiddenPrice) return onRequest;
  const isRange = property.priceType === "RANGE";
  const minimum = isRange ? property.priceMin : property.price;
  const maximum = property.priceMax;
  if (
    minimum == null ||
    !Number.isFinite(Number(minimum)) ||
    (isRange && (maximum == null || !Number.isFinite(Number(maximum))))
  )
    return onRequest;
  const amount = isRange
    ? `${priceNumber.format(Number(minimum))} – ${priceNumber.format(Number(maximum))}`
    : priceNumber.format(Number(minimum));
  const currency = property.currency === "CDF" ? "FC" : "$";
  const isRental =
    property.transaction === "location" || property.transactionType?.startsWith("RENTAL");
  return `${amount} ${currency}${isRental ? (language === "en" ? " /month" : " /mois") : ""}`;
}

export function formatPrice(
  value: number,
  transaction: "vente" | "location" | "Neuf" | "Commercial" = "vente",
  language: "fr" | "en" = "fr",
) {
  return transaction === "location"
    ? `${priceNumber.format(value)} $ ${language === "en" ? "/month" : "/mois"}`
    : `${priceNumber.format(value)} $`;
}

export function formatCompact(value: number) {
  return priceNumber.format(value);
}

export function relativeDate(iso: string, language: "fr" | "en" = "fr") {
  const days = Math.max(
    0,
    Math.round((Date.parse("2026-08-05T00:00:00Z") - Date.parse(iso)) / 86400000),
  );
  if (language === "en") {
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.round(days / 7)} weeks ago`;
    return `${Math.round(days / 30)} months ago`;
  }
  if (days === 0) return "aujourd'hui";
  if (days === 1) return "hier";
  if (days < 7) return `il y a ${days} jours`;
  if (days < 30) return `il y a ${Math.round(days / 7)} sem.`;
  return `il y a ${Math.round(days / 30)} mois`;
}
