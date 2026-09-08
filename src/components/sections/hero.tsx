import { motion } from "motion/react";
import { BadgeCheck, ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import heroImage from "@/assets/hero.jpg";
import { SearchBar } from "@/components/search/search-bar";
import { searchProperties } from "@/lib/api";
import type { SearchPropertiesParams } from "@/lib/api";
import { useI18n } from "@/i18n";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ onSearch }: { onSearch?: (params: SearchPropertiesParams) => void }) {
  const { language, t } = useI18n();
  const { data } = useQuery({
    queryKey: ["verified-properties-count", language],
    queryFn: () => searchProperties({ page: 1, limit: 1, isVerified: true }),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
  const verifiedCount = data?.total;
  return (
    <section id="top" className="relative isolate min-h-[92vh] overflow-hidden">
      <motion.img
        src={heroImage}
        alt="Villa contemporaine avec piscine surplombant le fleuve Congo à Kinshasa au crépuscule"
        width={1920}
        height={1280}
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease: EASE }}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 hero-overlay" />

      <div className="section-shell relative flex min-h-[92vh] flex-col justify-center pb-20 pt-32">
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-ink-foreground/20 bg-ink-foreground/10 px-3.5 py-1.5 text-xs font-semibold text-ink-foreground backdrop-blur-md"
        >
          <BadgeCheck className="size-3.5 text-primary" />
          {verifiedCount ?? "..."} {t("home.verifiedListings")}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
          className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.05] text-ink-foreground sm:text-6xl lg:text-[4.25rem]"
        >
          {t("home.heroTitle")}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.16, ease: EASE }}
          className="mt-5 max-w-xl text-base leading-relaxed text-ink-foreground/80 sm:text-lg"
        >
          {t("home.heroBody")}
        </motion.p>

        <div className="mt-10">
          <SearchBar onSearch={onSearch} />
        </div>

        <motion.a
          href="#annonces"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mx-auto mt-14 hidden w-fit items-center gap-2 text-xs font-semibold uppercase tracking-widest text-ink-foreground/70 transition-colors hover:text-ink-foreground lg:flex"
        >
          {t("home.discoverListings")}
          <ChevronDown className="size-4 animate-bounce" />
        </motion.a>
      </div>
    </section>
  );
}
