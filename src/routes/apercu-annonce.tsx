import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { PreviewCard } from "@/components/listing/PreviewCard";
import { getPropertyById } from "@/lib/api";

export const Route = createFileRoute("/apercu-annonce")({
  validateSearch: (search: Record<string, unknown>) => ({
    propertyId: typeof search.propertyId === "string" ? search.propertyId : "",
  }),
  head: () => ({ meta: [{ title: "Apercu de votre annonce - AgenceRose" }] }),
  component: ApercuAnnonce,
});

function ApercuAnnonce() {
  const search = Route.useSearch();
  const [property, setProperty] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const propertyId = search.propertyId || window.sessionStorage.getItem("immo-rose:lastSubmittedPropertyId") || "";
    if (!propertyId) {
      setError("Aucune annonce selectionnee");
      return;
    }

    void getPropertyById(propertyId)
      .then(setProperty)
      .catch((reason) => setError(reason instanceof Error ? reason.message : "Impossible de charger l'annonce"));
  }, [search.propertyId]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            Retour a l'accueil
          </Link>
          <span className="text-xs text-muted-foreground">Apercu prive</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {error && <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">{error}</p>}
        {!error && !property && <p className="py-20 text-center text-muted-foreground">Chargement de l'annonce...</p>}
        {property && <PreviewCard property={property} />}
      </main>
    </div>
  );
}
