import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, CalendarDays, FileText } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { getArticles } from "@/lib/api";
import { SectionHeading, Reveal } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

export function Articles() {
  const { language, t } = useI18n();
  const query = useQuery({
    queryKey: ["public", "articles", "home", language],
    queryFn: () => getArticles(undefined, language),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const articles = (query.data ?? []).slice(0, 3);

  return (
    <section id="articles" className="bg-surface py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow={t("articles.eyebrow")}
          title={t("articles.title")}
          description={t("articles.body")}
          action={
            <Button variant="outline" asChild>
              <Link to="/articles">
                {t("articles.all")} <ArrowRight />
              </Link>
            </Button>
          }
        />

        {query.isLoading ? (
          <div
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Chargement des articles"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-[25rem] animate-pulse rounded-2xl border border-border bg-muted"
              />
            ))}
          </div>
        ) : query.isError ? (
          <div className="grid place-items-center rounded-2xl border border-border bg-background p-10 text-center">
            <FileText className="size-8 text-muted-foreground" />
            <p className="mt-3 font-semibold">{t("articles.unavailable")}</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-background p-10 text-center">
            <BookOpen className="size-8 text-primary" />
            <p className="mt-3 font-semibold">{t("articles.empty")}</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <Reveal key={article.id} delay={index * 0.08} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-[var(--shadow-soft)] transition-shadow duration-300 hover:shadow-[var(--shadow-card)]">
                  <div className="aspect-[16/10] overflow-hidden bg-primary-soft">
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
                    <h3 className="mt-2 font-display text-xl font-bold leading-tight">
                      <Link
                        to="/articles/$slug"
                        params={{ slug: article.slug }}
                        className="transition-colors hover:text-primary"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    {article.excerpt ? (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {article.excerpt}
                      </p>
                    ) : null}
                    <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {article.publishedAt
                          ? new Date(article.publishedAt).toLocaleDateString(
                              language === "fr" ? "fr-FR" : "en-US",
                            )
                          : ""}
                      </span>
                      <Button asChild variant="link" size="sm" className="h-auto p-0">
                        <Link to="/articles/$slug" params={{ slug: article.slug }}>
                          {t("articles.read")} <ArrowRight className="size-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
