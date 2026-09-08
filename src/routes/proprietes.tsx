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
import { useI18n } from "@/i18n";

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
  const { language, t } = useI18n();
  const searchParams = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = useQuery({
    queryKey: ["all-properties", language, searchParams],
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
            <h1 className="text-3xl font-extrabold sm:text-5xl">{t("properties.title")}</h1>
            <p className="mt-3 max-w-2xl text-ink-foreground/70">
              {t("properties.body")}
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
              <p className="eyebrow mb-2">{t("properties.results")}</p>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                {query.isLoading
                  ? t("properties.loading")
                  : `${query.data?.total ?? 0} ${t("properties.available")}`}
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
              <h2 className="mt-4 text-xl font-bold">{t("properties.loadError")}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("properties.retryBody")}
              </p>
              <Button className="mt-5" onClick={() => query.refetch()}>
                {t("properties.retry")}
              </Button>
            </div>
          ) : properties.length === 0 ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-surface p-16 text-center">
              <SearchX className="size-8 text-primary" />
              <h2 className="mt-4 text-xl font-bold">{t("properties.empty")}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("properties.emptyBody")}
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
