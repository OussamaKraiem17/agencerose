import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PropertyCard } from "@/components/property/property-card";
import { SectionHeading } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { searchProperties } from "@/lib/api";

export function Featured() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["featured-properties"],
    queryFn: () => searchProperties({ page: 1, limit: 3, sortBy: "createdAt", sortOrder: "desc" }),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const featured = data?.items ?? [];

  return (
    <section className="bg-surface py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow="Sélection de la semaine"
          title="Biens d'exception"
          description="Trois coups de cœur choisis par nos conseillers, tous visités et vérifiés sur place."
          action={
            <Button variant="outline" asChild>
              <a href="#annonces">
                Toutes les annonces <ArrowRight />
              </a>
            </Button>
          }
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="h-96 animate-pulse rounded-2xl border border-border bg-muted"
                />
              ))
            : error
            ? (
                <div className="col-span-3 rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                  Impossible de charger les annonces depuis la base de données.
                </div>
              )
            : featured.map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      </div>
    </section>
  );
}
