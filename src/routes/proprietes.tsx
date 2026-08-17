import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SearchX } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SearchBar } from "@/components/search/search-bar";
import { PropertyCard, PropertyCardSkeleton } from "@/components/property/property-card";
import { LazyPropertyDrawer } from "@/components/property/lazy-property-drawer";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { Button } from "@/components/ui/button";
import { searchProperties, type SearchPropertiesParams } from "@/lib/api";
import { parsePropertySearch, serializePropertySearch } from "@/lib/property-search";

export const Route = createFileRoute("/proprietes")({
  validateSearch: parsePropertySearch,
  head: () => ({
    meta: [
      { title: "Propriétés | AgenceRose" },
      {
        name: "description",
        content: "Recherchez toutes les propriétés disponibles sur AgenceRose.",
      },
    ],
  }),
  component: ProprietesPage,
});

function ProprietesPage() {
  const searchParams = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = useQuery({
    queryKey: ["all-properties", searchParams],
    queryFn: () => searchProperties(searchParams),
    staleTime: 60_000,
    retry: false,
  });
  const properties = useMemo(() => query.data?.items ?? [], [query.data?.items]);

  return (
    <div className="min-h-dvh bg-background">
      <Header />
      <main>
        <section
          id="top"
          className="border-b border-ink-foreground/10 bg-ink pb-12 pt-32 text-ink-foreground"
        >
          <div className="section-shell">
            <p className="eyebrow mb-3">AgenceRose</p>
            <h1 className="text-3xl font-extrabold sm:text-5xl">Toutes les propriétés</h1>
            <p className="mt-3 max-w-2xl text-ink-foreground/70">
              Trouvez le bien qui correspond à votre projet, puis contactez directement son agence.
            </p>
            <div className="mt-8">
              <SearchBar
                variant="inline"
                initialParams={searchParams}
                onSearch={(next) =>
                  void navigate({ search: serializePropertySearch(next), replace: true })
                }
              />
            </div>
          </div>
        </section>

        <section className="section-shell py-12">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Résultats</p>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                {query.isLoading
                  ? "Chargement…"
                  : `${query.data?.total ?? 0} propriétés disponibles`}
              </h2>
            </div>
          </div>

          {query.isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }, (_, index) => (
                <PropertyCardSkeleton key={index} />
              ))}
            </div>
          ) : query.error ? (
            <div className="grid place-items-center rounded-2xl border border-destructive/30 bg-destructive/5 p-12 text-center">
              <SearchX className="size-8 text-destructive" />
              <h2 className="mt-4 text-xl font-bold">Impossible de charger les propriétés</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Vérifiez la connexion au serveur puis réessayez.
              </p>
              <Button className="mt-5" onClick={() => query.refetch()}>
                Réessayer
              </Button>
            </div>
          ) : properties.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-surface p-16 text-center">
              <SearchX className="size-8 text-primary" />
              <h2 className="mt-4 text-xl font-bold">Aucune propriété trouvée</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Modifiez vos critères de recherche.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
      <LazyAuthModal />
      <LazyPropertyDrawer />
    </div>
  );
}
