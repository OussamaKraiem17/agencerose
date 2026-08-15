import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { PropertyCard } from "@/features/account/components/property-card";
import { Button } from "@/components/ui/button";
import { getMyFavorites } from "@/lib/api";
import { useApp } from "@/context/app-context";

export const Route = createFileRoute("/_account/favoris")({
  head: () => ({
    meta: [
      { title: "Mes favoris | AgenceRose" },
      { name: "description", content: "Retrouvez tous les biens que vous avez sauvegardés." },
    ],
  }),
  component: FavorisPage,
});

function FavorisPage() {
  const queryClient = useQueryClient();
  const { toggleFavorite } = useApp();
  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ["account", "favorites"],
    queryFn: getMyFavorites,
  });

  const remove = async (id: string) => {
    await toggleFavorite(id);
    await queryClient.invalidateQueries({ queryKey: ["account", "favorites"] });
  };

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Mes favoris</h1>
      <p className="mt-2 text-muted-foreground">
        {isLoading
          ? "Chargement…"
          : `${favorites.length} bien${favorites.length > 1 ? "s" : ""} sauvegardé${favorites.length > 1 ? "s" : ""}`}
      </p>

      {!isLoading && favorites.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-card p-12 text-center shadow-[var(--shadow-soft)]">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary-soft">
            <Heart className="h-7 w-7 text-primary" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Vous n&apos;avez pas encore de favoris</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ajoutez des biens à vos favoris pour les retrouver ici.
          </p>
          <Button asChild className="mt-6 rounded-full px-6 font-bold">
            <Link to="/">Explorer les biens</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((favorite) => (
            <PropertyCard
              key={favorite.id}
              property={favorite.property}
              favorite
              onToggleFavorite={remove}
            />
          ))}
        </div>
      )}
    </main>
  );
}
