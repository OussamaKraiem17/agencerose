import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CalendarDays, FileText } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/lib/api";
import { useI18n } from "@/i18n";

export const Route = createFileRoute("/articles")({
  validateSearch: (search: Record<string, unknown>) => ({
    category:
      search.category === "ACHAT" || search.category === "LOCATION" ? search.category : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Articles | AgenceRose" },
      {
        name: "description",
        content: "Conseils, actualites et guides pour vos projets immobiliers.",
      },
    ],
  }),
  component: ArticlesPage,
});

function ArticlesPage() {
  const { category } = Route.useSearch();
  const { language, t } = useI18n();
  const query = useQuery({
    queryKey: ["public", "articles", category ?? "all", language],
    queryFn: () => getArticles(category, language),
  });
  const articles = query.data ?? [];

  return (
    <div className="min-h-dvh bg-background">
      <Header solid />
      <main className="section-shell pb-20 pt-32">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            {t("articles.eyebrow")}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            {category === "ACHAT"
              ? t("Le guide pour acheter sereinement.")
              : category === "LOCATION"
                ? t("Le guide pour louer en confiance.")
                : t("Des repères pour mieux habiter.")}
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            {category === "ACHAT"
              ? t("Conseils pratiques et étapes clés pour réussir votre achat immobilier.")
              : category === "LOCATION"
                ? t("Conseils pratiques et bonnes pratiques pour trouver votre prochaine location.")
                : t(
                    "Conseils pratiques, tendances du marché et inspirations pour acheter, louer ou vendre en toute confiance.",
                  )}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" aria-label="Filtrer les guides">
          <Link
            to="/articles"
            className={`rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors ${!category ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-secondary"}`}
          >
            {t("articles.all")}
          </Link>
          <Link
            to="/articles"
            search={{ category: "ACHAT" }}
            className={`rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors ${category === "ACHAT" ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-secondary"}`}
          >
            {t("nav.buyGuide")}
          </Link>
          <Link
            to="/articles"
            search={{ category: "LOCATION" }}
            className={`rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors ${category === "LOCATION" ? "border-primary/30 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-secondary"}`}
          >
            {t("nav.rentGuide")}
          </Link>
        </div>

        {query.isLoading ? (
          <div className="mt-14 grid place-items-center py-20 text-sm text-muted-foreground">
            {t("Chargement des articles...")}
          </div>
        ) : query.isError ? (
          <div className="mt-14 border border-border bg-surface p-8 text-center">
            <FileText className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-semibold">{t("articles.unavailable")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("Vérifiez la connexion au serveur puis rechargez la page.")}
            </p>
          </div>
        ) : articles.length === 0 ? (
          <div className="mt-14 border border-border bg-surface p-10 text-center">
            <BookOpen className="mx-auto size-9 text-muted-foreground" />
            <p className="mt-3 font-semibold">{t("articles.empty")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("Les prochaines publications apparaîtront ici.")}
            </p>
          </div>
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-[var(--shadow-soft)]"
              >
                <div className="aspect-[16/9] overflow-hidden bg-primary-soft">
                  {article.coverImageUrl ? (
                    <Link
                      to="/articles/$slug"
                      params={{ slug: article.slug }}
                      aria-label={`Lire ${article.title}`}
                      className="block size-full"
                    >
                      <img
                        src={article.coverImageUrl}
                        alt=""
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </Link>
                  ) : (
                    <div className="grid size-full place-items-center text-primary">
                      <BookOpen className="size-10" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  {article.category ? (
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                      {article.category}
                    </p>
                  ) : null}
                  <h2 className="mt-2 font-display text-2xl font-bold leading-tight text-foreground">
                    <Link
                      to="/articles/$slug"
                      params={{ slug: article.slug }}
                      className="transition-colors hover:text-primary"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  {article.excerpt ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {article.excerpt}
                    </p>
                  ) : null}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      {article.publishedAt
                        ? new Date(article.publishedAt).toLocaleDateString("fr-FR")
                        : ""}
                    </span>
                    <Button asChild variant="link" size="sm">
                      <Link to="/articles/$slug" params={{ slug: article.slug }}>
                        Lire <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
      <LazyAuthModal />
    </div>
  );
}
