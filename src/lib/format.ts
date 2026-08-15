const numberFr = new Intl.NumberFormat("fr-FR");

export function formatPrice(value: number, transaction: "vente" | "location" = "vente") {
  return transaction === "location"
    ? `${numberFr.format(value)} $ /mois`
    : `${numberFr.format(value)} $`;
}

export function formatCompact(value: number) {
  return numberFr.format(value);
}

export function relativeDate(iso: string) {
  const days = Math.max(
    0,
    Math.round((Date.parse("2026-08-05T00:00:00Z") - Date.parse(iso)) / 86400000),
  );
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Hier";
  if (days < 7) return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.round(days / 7)} sem.`;
  return `Il y a ${Math.round(days / 30)} mois`;
}
