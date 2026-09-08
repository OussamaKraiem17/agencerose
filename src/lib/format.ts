const numberFr = new Intl.NumberFormat("fr-FR");

export function formatPrice(
  value: number,
  transaction: "vente" | "location" | "Neuf" | "Commercial" = "vente",
  language: "fr" | "en" = "fr",
) {
  const formatter = language === "en" ? new Intl.NumberFormat("en-US") : numberFr;
  return transaction === "location"
    ? `${formatter.format(value)} $ ${language === "en" ? "/month" : "/mois"}`
    : `${formatter.format(value)} $`;
}

export function formatCompact(value: number) {
  return numberFr.format(value);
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
