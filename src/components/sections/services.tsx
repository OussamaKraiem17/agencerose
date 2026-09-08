import { ArrowRight, Key, Search, Tag } from "lucide-react";
import { SectionHeading, Reveal } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/app-context";
import { toast } from "sonner";
import { useI18n } from "@/i18n";

const SERVICES = [
  { icon: Search, title: "home.buy", body: "service.buyBody", cta: "home.findProperty" },
  { icon: Key, title: "home.rent", body: "service.rentBody", cta: "home.viewRentals" },
  { icon: Tag, title: "home.sell", body: "service.sellBody", cta: "home.estimate" },
] as const;

export function Services() {
  const { requireAuth } = useApp();
  const { t } = useI18n();

  return (
    <section id="services" className="bg-background py-20">
      <div className="section-shell">
        <SectionHeading
          eyebrow={t("home.services")}
          title={t("home.servicesTitle")}
          description={t("home.servicesBody")}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <Reveal key={service.title} delay={index * 0.08} className="h-full">
                <article className="group hover-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 shadow-[var(--shadow-soft)]">
                  <span className="grid size-14 place-items-center rounded-2xl bg-ink text-ink-foreground transition-colors duration-300 group-hover:bg-primary">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-6 text-xl font-extrabold">{t(service.title)}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{t(service.body)}</p>
                  <Button
                    variant="link"
                    className="mt-5 h-auto w-fit p-0"
                    onClick={() => requireAuth(() => toast.success(`${t(service.title)}: ${t("service.callback")}`))}
                  >
                    {t(service.cta)} <ArrowRight />
                  </Button>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
