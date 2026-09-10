import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { LazyAuthModal } from "@/components/auth/lazy-auth-modal";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getArticle } from "@/lib/api";
import { useI18n } from "@/i18n";

export const Route = createFileRoute("/articles_/$slug")({
  head: () => ({ meta: [{ title: "Article | AgenceRose" }] }),
  component: ArticlePage,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { language, t } = useI18n();
  const query = useQuery({
    queryKey: ["public", "article", slug, language],
    queryFn: () => getArticle(slug, language),
  });
  const article = query.data;

  return (
    <div className="min-h-dvh bg-background">
      <Header solid />
      <main className="section-shell pb-20 pt-32">
        {query.isLoading ? (
          <div className="grid place-items-center py-24 text-sm text-muted-foreground">
            {t("Chargement de l'article...")}
          </div>
        ) : query.isError || !article ? (
          <div className="mx-auto max-w-xl py-20 text-center">
            <h1 className="font-display text-3xl font-bold">{t("Article introuvable")}</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {t("Cette publication n'est plus disponible.")}
            </p>
            <Link
              to="/articles"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"
            >
              <ArrowLeft className="size-4" /> Retour aux articles
            </Link>
          </div>
        ) : (
          <article className="mx-auto max-w-3xl rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-soft)] md:p-10">
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" /> Tous les articles
            </Link>
            {article.coverImageUrl ? (
              <img
                src={article.coverImageUrl}
                alt=""
                className="mt-8 aspect-[16/8] w-full rounded-lg object-cover"
              />
            ) : null}
            <div className="mt-10">
              {article.category ? (
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  {article.category}
                </p>
              ) : null}
              <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight text-foreground md:text-6xl">
                {article.title}
              </h1>
              <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="size-4" />
                {article.publishedAt
                  ? new Date(article.publishedAt).toLocaleDateString(
                      language === "fr" ? "fr-FR" : "en-US",
                      { dateStyle: "long" },
                    )
                  : ""}
              </div>
              {article.excerpt ? (
                <p className="mt-8 border-l-2 border-primary pl-5 text-lg leading-8 text-muted-foreground">
                  {article.excerpt}
                </p>
              ) : null}
              <div className="mt-10 whitespace-pre-wrap text-base leading-8 text-foreground">
                {article.body}
              </div>
            </div>
          </article>
        )}
      </main>
      <Footer />
      <LazyAuthModal />
    </div>
  );
}
